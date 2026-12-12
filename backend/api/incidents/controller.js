import crypto from 'crypto';
import path from 'path';
import fs from 'fs/promises';
import { fileURLToPath } from 'url';

import Incident from './model.js';
import Monument from '../monuments/model.js';
import { ok, fail } from '../../helpers/response.js';
import { notifyHighSeverityIncident } from '../../microservices/notification.service.js';

const uploadsRoot = fileURLToPath(new URL('../../uploads/', import.meta.url));
const imagesDir = path.join(uploadsRoot, 'images');
const ALLOWED_EXTS = new Map([
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.png', 'image/png'],
  ['.webp', 'image/webp']
]);
const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function saveIncidentPhoto(file) {
  if (!file) return null;

  const extension = path.extname(file.name || '').toLowerCase();
  if (!ALLOWED_EXTS.has(extension)) {
    throw new Error('Extensión de foto no permitida. Usa jpg, jpeg, png o webp');
  }
  const expectedMime = ALLOWED_EXTS.get(extension);
  if (file.mimetype && file.mimetype !== expectedMime) {
    throw new Error('El contenido de la fotografía no coincide con su extensión');
  }

  await fs.mkdir(imagesDir, { recursive: true });
  const filename = `inc-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${extension}`;
  const destination = path.join(imagesDir, filename);

  if (file.tempFilePath) {
    await fs.copyFile(file.tempFilePath, destination);
    await fs.unlink(file.tempFilePath).catch(() => {});
  } else {
    await file.mv(destination);
  }

  return `/uploads/images/${filename}`;
}

export async function listIncidents(req, res) {
  const filter = { status: true };

  if (req.query.search) {
    const rx = new RegExp(escapeRegex(req.query.search), 'i');
    filter.$or = [{ title: rx }, { description: rx }, { reporterName: rx }];
  }
  for (const key of ['incidentStatus', 'severity', 'damageType', 'monumentId']) {
    if (req.query[key] !== undefined && req.query[key] !== '') {
      filter[key] = req.query[key];
    }
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Incident.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('monumentId', 'title code category location')
      .populate('poiId', 'name code category location'),
    Incident.countDocuments(filter)
  ]);

  return ok(res, { items, total, page, limit, pages: Math.ceil(total / limit) });
}

export async function getIncidentById(req, res) {
  const incident = await Incident.findOne({ _id: req.params.id, status: true })
    .populate('monumentId', 'title code category location')
    .populate('poiId', 'name code category location')
    .populate('assignedTo', 'name email role');

  if (!incident) return fail(res, 404, 'NOT_FOUND', 'Incidencia no encontrada');
  return ok(res, incident);
}

export async function createIncident(req, res) {
  const data = { ...req.body, incidentStatus: 'Registrada', status: true };
  if (req.user) data.createdBy = req.user.id;

  const photoFile = req.files?.photo || req.files?.image;
  if (photoFile) {
    try {
      data.photoUrl = await saveIncidentPhoto(Array.isArray(photoFile) ? photoFile[0] : photoFile);
    } catch (error) {
      return fail(res, 400, 'VALIDATION_ERROR', error.message);
    }
  }

  const newIncident = await Incident.create(data);
  const monument = data.monumentId
    ? await Monument.findOne({ _id: data.monumentId, status: true }).select('title code')
    : null;

  req.app.get('io')?.emit('new_incident', newIncident);

  notifyHighSeverityIncident(newIncident, monument).catch((err) => {
    console.warn('[mcp-telegram] Error enviando alerta:', err.message);
  });

  return ok(res, newIncident, 201);
}

export async function updateIncident(req, res) {
  const allowed = {};
  for (const key of ['incidentStatus', 'severity', 'assignedTo', 'resolutionNotes']) {
    if (req.body[key] !== undefined) allowed[key] = req.body[key];
  }

  const incident = await Incident.findOneAndUpdate(
    { _id: req.params.id, status: true },
    allowed,
    { new: true, runValidators: true }
  ).populate('monumentId', 'title code');

  if (!incident) return fail(res, 404, 'NOT_FOUND', 'Incidencia no encontrada');

  req.app.get('io')?.emit('incident:updated', {
    id: incident._id,
    incidentStatus: incident.incidentStatus,
    severity: incident.severity
  });

  return ok(res, incident);
}

export async function deleteIncident(req, res) {
  const incident = await Incident.findOneAndUpdate(
    { _id: req.params.id, status: true },
    { status: false },
    { new: true }
  );

  if (!incident) return fail(res, 404, 'NOT_FOUND', 'Incidencia no encontrada');
  return ok(res, { id: incident._id, status: false, deleted: true });
}
