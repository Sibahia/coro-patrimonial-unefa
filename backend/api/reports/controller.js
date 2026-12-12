import CitizenReport from './citizen-report.model.js';
import { ok, fail } from '../../helpers/response.js';
import { processImages, removeImages } from '../../helpers/images.js';

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const PUBLIC_PROJECTION = [
  'title',
  'description',
  'category',
  'placeType',
  'placeId',
  'location',
  'images',
  'reportStatus',
  'priority',
  'resolutionNotes',
  'resolvedAt',
  'createdAt',
  'updatedAt'
].join(' ');

const canManage = (req) => ['admin', 'editor'].includes(req.user?.role);

function pagination(req) {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  return { page, limit, skip: (page - 1) * limit };
}

function listFilter(req) {
  const filter = {};
  if (!(canManage(req) && req.query.includeDeleted === 'true')) filter.status = true;

  if (req.query.search) {
    const rx = new RegExp(escapeRegex(req.query.search), 'i');
    filter.$or = [{ title: rx }, { description: rx }];
  }
  for (const key of ['category', 'reportStatus', 'placeType', 'priority']) {
    if (req.query[key] !== undefined && req.query[key] !== '') filter[key] = req.query[key];
  }
  if (req.query.placeId) filter.placeId = req.query.placeId;
  return filter;
}

function pickCreate(body = {}) {
  const data = {};
  for (const key of [
    'title',
    'description',
    'category',
    'placeType',
    'placeId',
    'location',
    'images',
    'reporter',
    'priority'
  ]) {
    if (body[key] !== undefined) data[key] = body[key];
  }
  return data;
}

function pickUpdate(body = {}) {
  const data = {};
  for (const key of [
    'title',
    'description',
    'category',
    'placeType',
    'placeId',
    'location',
    'images',
    'reporter',
    'reportStatus',
    'priority',
    'resolutionNotes'
  ]) {
    if (body[key] !== undefined) data[key] = body[key];
  }
  return data;
}

export async function list(req, res) {
  const filter = listFilter(req);
  const { page, limit, skip } = pagination(req);
  const query = CitizenReport.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  if (!canManage(req)) query.select(PUBLIC_PROJECTION);

  const [items, total] = await Promise.all([query, CitizenReport.countDocuments(filter)]);
  return ok(res, { items, total, page, limit, pages: Math.ceil(total / limit) });
}

export async function getById(req, res) {
  const filter = { _id: req.params.id };
  if (!(canManage(req) && req.query.includeDeleted === 'true')) filter.status = true;

  const query = CitizenReport.findOne(filter);
  if (!canManage(req)) query.select(PUBLIC_PROJECTION);

  const report = await query;
  if (!report) return fail(res, 404, 'NOT_FOUND', 'Reporte no encontrado');
  return ok(res, report);
}

export async function create(req, res) {
  const data = pickCreate(req.body);
  const uploaded = await processImages(req, res);
  if (uploaded === null) return;

  if (uploaded.length) {
    const existing = Array.isArray(data.images) ? data.images : [];
    data.images = [...existing, ...uploaded];
  }
  if (req.user) {
    data.createdBy = req.user.id;
    data.reporterId = req.user.id;
  }

  let report;
  try {
    report = await CitizenReport.create(data);
  } catch (error) {
    await removeImages(uploaded);
    throw error;
  }

  req.app.get('io')?.emit('report:created', {
    id: report._id,
    title: report.title,
    category: report.category,
    location: report.location
  });

  return ok(res, report, 201);
}

export async function update(req, res) {
  if (!canManage(req)) {
    return fail(res, 403, 'FORBIDDEN', 'No tienes permisos para gestionar reportes');
  }

  const data = pickUpdate(req.body);
  const uploaded = await processImages(req, res);
  if (uploaded === null) return;

  if (uploaded.length) {
    const existing = Array.isArray(data.images) ? data.images : [];
    data.images = [...existing, ...uploaded];
  }

  if (data.reportStatus === 'resolved' || data.reportStatus === 'rejected') {
    data.resolvedAt = new Date();
    data.resolvedBy = req.user.id;
  } else if (data.reportStatus) {
    data.resolvedAt = null;
    data.resolvedBy = null;
  }

  let report;
  try {
    report = await CitizenReport.findOneAndUpdate(
      { _id: req.params.id, status: true },
      { $set: data },
      { new: true, runValidators: true }
    );
  } catch (error) {
    await removeImages(uploaded);
    throw error;
  }

  if (!report) {
    await removeImages(uploaded);
    return fail(res, 404, 'NOT_FOUND', 'Reporte no encontrado');
  }

  req.app.get('io')?.emit('report:updated', {
    id: report._id,
    reportStatus: report.reportStatus,
    title: report.title
  });

  return ok(res, report);
}

export async function remove(req, res) {
  if (!canManage(req)) {
    return fail(res, 403, 'FORBIDDEN', 'No tienes permisos para gestionar reportes');
  }
  const report = await CitizenReport.findOneAndUpdate(
    { _id: req.params.id, status: true },
    { $set: { status: false, deletedAt: new Date() } },
    { new: true }
  );
  if (!report) return fail(res, 404, 'NOT_FOUND', 'Reporte no encontrado');
  return ok(res, { id: report._id, deleted: true });
}

export async function restore(req, res) {
  const report = await CitizenReport.findByIdAndUpdate(
    req.params.id,
    { $set: { status: true, deletedAt: null } },
    { new: true }
  );
  if (!report) return fail(res, 404, 'NOT_FOUND', 'Reporte no encontrado');
  return ok(res, report);
}
