import { ok, fail } from './response.js';
import { processImages, removeImages } from './images.js';

const INTERNAL_FIELDS = [
  '_id',
  '__v',
  'createdAt',
  'updatedAt',
  'deletedAt',
  'status',
  'createdBy',
  'passwordHash'
];

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function pickBody(Model, body = {}) {
  const paths = Model.schema.paths;
  const data = {};
  for (const [key, value] of Object.entries(body)) {
    if (INTERNAL_FIELDS.includes(key) || !paths[key]) continue;
    data[key] = value;
  }
  return data;
}

function visibilityFilter(req, options) {
  const { publicFilter = null, publishedField = null, publishedValue = 'published' } = options;
  const filter = {};

  const canSeeDeleted = req.user?.role === 'admin' && req.query?.includeDeleted === 'true';
  if (!canSeeDeleted) filter.status = true;

  if (!req.user) {
    if (publicFilter) Object.assign(filter, publicFilter);
    if (publishedField) filter[publishedField] = publishedValue;
  }
  return filter;
}

function pagination(req) {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  return { page, limit, skip: (page - 1) * limit };
}

/**
 * Controlador CRUD genérico con borrado lógico (`status`), visibilidad pública
 * (`publicationStatus`) y publicación opcional vía Socket.IO.
 */
export function createCrudController(Model, options = {}) {
  const {
    searchFields = [],
    allowedFilters = [],
    tagFilter = false,
    featuredFilter = false,
    publishedField = null,
    publishedValue = 'published',
    populate = [],
    sort = { createdAt: -1 },
    entity = null,
    imageField = null,
    publicFilter = null
  } = options;

  const emitPublish = (req, doc) => {
    if (!entity || !publishedField || doc[publishedField] !== publishedValue) return;
    req.app.get('io')?.emit('content:published', {
      entity,
      id: doc._id,
      title: doc.name || doc.title || null
    });
  };

  return {
    list: async (req, res) => {
      const filter = visibilityFilter(req, options);

      if (req.query.search && searchFields.length) {
        const rx = new RegExp(escapeRegex(req.query.search), 'i');
        filter.$or = searchFields.map((field) => ({ [field]: rx }));
      }
      for (const key of allowedFilters) {
        if (req.query[key] !== undefined && req.query[key] !== '') filter[key] = req.query[key];
      }
      if (tagFilter && req.query.tag) filter.tags = req.query.tag;
      if (featuredFilter && req.query.featured === 'true') filter.isFeatured = true;

      const { page, limit, skip } = pagination(req);
      const [items, total] = await Promise.all([
        Model.find(filter).sort(sort).skip(skip).limit(limit).populate(populate),
        Model.countDocuments(filter)
      ]);

      return ok(res, { items, total, page, limit, pages: Math.ceil(total / limit) });
    },

    getById: async (req, res) => {
      const key = String(req.params.id);
      const identity = /^[0-9a-fA-F]{24}$/.test(key) ? { _id: key } : { slug: key };
      const filter = { ...identity, ...visibilityFilter(req, options) };
      const doc = await Model.findOne(filter).populate(populate);
      if (!doc) return fail(res, 404, 'NOT_FOUND', 'Recurso no encontrado');
      return ok(res, doc);
    },

    create: async (req, res) => {
      const data = pickBody(Model, req.body);
      if (req.user && Model.schema.path('createdBy')) data.createdBy = req.user.id;

      let uploaded = [];
      if (imageField) {
        const urls = await processImages(req, res);
        if (urls === null) return;
        uploaded = urls;
        if (uploaded.length) {
          const existing = Array.isArray(data[imageField]) ? data[imageField] : [];
          data[imageField] = [...existing, ...uploaded];
        }
      }

      let doc;
      try {
        doc = await Model.create(data);
      } catch (error) {
        await removeImages(uploaded);
        throw error;
      }
      emitPublish(req, doc);
      return ok(res, doc, 201);
    },

    update: async (req, res) => {
      const data = pickBody(Model, req.body);
      if (options.validateUpdate) await options.validateUpdate(req, data);
      let uploaded = [];
      let push = null;

      if (imageField) {
        const urls = await processImages(req, res);
        if (urls === null) return;
        uploaded = urls;
        if (uploaded.length) {
          delete data[imageField];
          push = { [imageField]: { $each: uploaded } };
        }
      }

      let doc;
      try {
        doc = await Model.findOneAndUpdate(
          { _id: req.params.id, ...visibilityFilter(req, options) },
          { $set: data, ...(push ? { $push: push } : {}) },
          { new: true, runValidators: true }
        ).populate(populate);
      } catch (error) {
        await removeImages(uploaded);
        throw error;
      }

      if (!doc) {
        await removeImages(uploaded);
        return fail(res, 404, 'NOT_FOUND', 'Recurso no encontrado');
      }
      emitPublish(req, doc);
      return ok(res, doc);
    },

    remove: async (req, res) => {
      const doc = await Model.findOneAndUpdate(
        { _id: req.params.id, status: true },
        { $set: { status: false, deletedAt: new Date() } },
        { new: true }
      );
      if (!doc) return fail(res, 404, 'NOT_FOUND', 'Recurso no encontrado');
      return ok(res, { id: doc._id, deleted: true });
    },

    restore: async (req, res) => {
      const doc = await Model.findByIdAndUpdate(
        req.params.id,
        { $set: { status: true, deletedAt: null } },
        { new: true }
      ).populate(populate);
      if (!doc) return fail(res, 404, 'NOT_FOUND', 'Recurso no encontrado');
      return ok(res, doc);
    }
  };
}
