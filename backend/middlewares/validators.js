import mongoose from 'mongoose';
import { z } from 'zod';
import { fail } from '../helpers/response.js';

const objectIdString = z.string().refine((val) => mongoose.isValidObjectId(val), {
  message: 'ID inválido'
});

const optionalObjectId = z.preprocess(
  (val) => (val === '' || val === null ? undefined : val),
  objectIdString.optional()
);

function parseJsonObject(val) {
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return undefined;
    try {
      return JSON.parse(trimmed);
    } catch {
      return val;
    }
  }
  return val;
}

/**
 * Normaliza campos anidados enviados vía multipart/form-data (e.g. location[lat] o JSON strings).
 */
function normalizeMultipartBody(body = {}) {
  if (!body || typeof body !== 'object') return body;
  const normalized = { ...body };

  for (const nestedKey of ['location', 'gpsLocation', 'venue', 'waypoints', 'images', 'tags', 'monumentIds', 'poiIds']) {
    if (typeof normalized[nestedKey] === 'string') {
      normalized[nestedKey] = parseJsonObject(normalized[nestedKey]);
    }
  }

  for (const parent of ['location', 'gpsLocation', 'venue']) {
    const bracketPrefix = `${parent}[`;
    const dotPrefix = `${parent}.`;
    for (const [key, val] of Object.entries(body)) {
      if (key.startsWith(bracketPrefix) && key.endsWith(']')) {
        const sub = key.slice(bracketPrefix.length, -1);
        normalized[parent] = normalized[parent] && typeof normalized[parent] === 'object' ? normalized[parent] : {};
        normalized[parent][sub] = val;
        delete normalized[key];
      } else if (key.startsWith(dotPrefix)) {
        const sub = key.slice(dotPrefix.length);
        normalized[parent] = normalized[parent] && typeof normalized[parent] === 'object' ? normalized[parent] : {};
        normalized[parent][sub] = val;
        delete normalized[key];
      }
    }
  }

  return normalized;
}

export function validateParams(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.params);
    if (result.success) {
      req.params = result.data;
      return next();
    }
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join('.') || 'params',
      message: issue.message
    }));
    return fail(res, 400, 'VALIDATION_ERROR', 'Parámetros inválidos', details);
  };
}

export function validateBody(schema) {
  return (req, res, next) => {
    const candidate = normalizeMultipartBody(req.body);
    const result = schema.safeParse(candidate);
    if (result.success) {
      req.body = result.data;
      return next();
    }
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join('.') || 'body',
      message: issue.message
    }));
    return fail(res, 400, 'VALIDATION_ERROR', 'Revisa los datos enviados', details);
  };
}

export const idParamSchema = z.object({
  id: objectIdString
});

export const validateId = validateParams(idParamSchema);

const emailSchema = z.string({ required_error: 'El email es obligatorio' })
  .trim()
  .toLowerCase()
  .email('Email inválido');

const phoneVeSchema = z.string()
  .trim()
  .regex(/^(\+58|0)4\d{2}-?\d{7}$/, 'Teléfono venezolano inválido (formato 04XX-XXXXXXX)');

const coordinatesSchema = z.object({
  lat: z.coerce.number({ invalid_type_error: 'Latitud inválida' }).min(-90, 'Latitud inválida').max(90, 'Latitud inválida'),
  lng: z.coerce.number({ invalid_type_error: 'Longitud inválida' }).min(-180, 'Longitud inválida').max(180, 'Longitud inválida'),
  address: z.string().trim().optional(),
  sector: z.string().trim().optional()
});

export const registerSchema = z.object({
  name: z.string({ required_error: 'El nombre es obligatorio' }).trim().min(2, 'El nombre debe tener al menos 2 caracteres'),
  email: emailSchema,
  password: z.string({ required_error: 'La contraseña es obligatoria' }).min(8, 'La contraseña debe tener al menos 8 caracteres'),
  role: z.enum(['admin', 'editor', 'guide', 'citizen']).optional(),
  phone: z.string().trim().optional()
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string({ required_error: 'La contraseña es obligatoria' }).min(1, 'La contraseña es obligatoria')
});

export const userUpdateSchema = z.object({
  name: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres').optional(),
  email: emailSchema.optional(),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres').optional(),
  role: z.enum(['admin', 'editor', 'guide', 'citizen']).optional(),
  phone: z.string().trim().optional(),
  status: z.boolean().optional()
});

export const monumentSchema = z.object({
  title: z.string({ required_error: 'El título es obligatorio' }).trim().min(2, 'El título es obligatorio'),
  code: z.string({ required_error: 'El código es obligatorio' }).trim().min(2, 'El código es obligatorio').toUpperCase(),
  category: z.enum(['Religioso', 'Civil', 'Militar', 'Plaza', 'Museo', 'Casona'], {
    errorMap: () => ({ message: 'Categoría de monumento inválida' })
  }),
  period: z.string().trim().optional(),
  constructionType: z.enum(['Tapia', 'Adobe', 'Bahareque', 'Mampostería'], {
    errorMap: () => ({ message: 'Tipo de construcción inválido' })
  }),
  location: coordinatesSchema.partial().optional(),
  history: z.string().optional(),
  architecturalSummary: z.string().optional(),
  images: z.array(z.string().trim()).optional(),
  audioGuideUrl: z.string().trim().optional(),
  qrCodeUrl: z.string().trim().optional(),
  conservationStatus: z.enum(['Excelente', 'Regular', 'Deteriorado', 'Critico']).optional(),
  publicationStatus: z.enum(['draft', 'published', 'archived']).optional()
});

export const poiSchema = z.object({
  name: z.string({ required_error: 'El nombre es obligatorio' }).trim().min(2, 'El nombre es obligatorio'),
  code: z.string({ required_error: 'El código es obligatorio' }).trim().min(2, 'El código es obligatorio').toUpperCase(),
  category: z.enum(['Museo', 'Plaza', 'Posada', 'Restaurante', 'Artesania', 'Comercio', 'Mirador'], {
    errorMap: () => ({ message: 'Categoría de punto de interés inválida' })
  }),
  description: z.string().optional(),
  location: coordinatesSchema,
  schedule: z.string().trim().optional(),
  contactPhone: z.string().trim().optional(),
  whatsappUrl: z.string().trim().optional(),
  images: z.array(z.string().trim()).optional(),
  tags: z.array(z.string().trim()).optional(),
  isPartner: z.coerce.boolean().optional(),
  isFeatured: z.coerce.boolean().optional(),
  publicationStatus: z.enum(['draft', 'published', 'archived']).optional()
});

const waypointSchema = z.object({
  order: z.coerce.number().int().min(1),
  label: z.string().trim().min(1),
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  monumentId: optionalObjectId,
  poiId: optionalObjectId
});

export const tourSchema = z.object({
  title: z.string({ required_error: 'El título es obligatorio' }).trim().min(2, 'El título es obligatorio'),
  code: z.string({ required_error: 'El código es obligatorio' }).trim().min(2, 'El código es obligatorio').toUpperCase(),
  description: z.string().optional(),
  theme: z.enum(['Colonial', 'Religioso', 'Arquitectonico', 'Gastronomico', 'Nocturno']).optional(),
  difficulty: z.enum(['Facil', 'Moderada', 'Exigente']).optional(),
  estimatedMinutes: z.coerce.number().int().min(5).optional(),
  distanceMeters: z.coerce.number().min(50).optional(),
  monumentIds: z.array(objectIdString).optional(),
  poiIds: z.array(objectIdString).optional(),
  waypoints: z.array(waypointSchema).optional(),
  audioGuideUrl: z.string().trim().optional(),
  coverImage: z.string().trim().optional(),
  publicationStatus: z.enum(['draft', 'published', 'archived']).optional()
});

export const incidentCreateSchema = z.object({
  monumentId: optionalObjectId,
  poiId: optionalObjectId,
  reporterName: z.string({ required_error: 'El nombre del reportante es obligatorio' }).trim().min(2, 'El nombre es obligatorio'),
  reporterPhone: phoneVeSchema,
  reporterEmail: emailSchema.optional(),
  title: z.string().trim().optional(),
  description: z.string({ required_error: 'La descripción es obligatoria' }).trim().min(10, 'Describe el problema en al menos 10 caracteres'),
  damageType: z.enum(['Grieta', 'Humedad', 'Filtracion', 'Vandalismo', 'Desprendimiento', 'Otro']).optional(),
  severity: z.enum(['Baja', 'Media', 'Alta', 'Urgente']).default('Media'),
  photoUrl: z.string().trim().optional(),
  gpsLocation: coordinatesSchema
});

export const incidentUpdateSchema = z.object({
  incidentStatus: z.enum(['Registrada', 'En Inspección', 'En Restauración', 'Resuelta']).optional(),
  severity: z.enum(['Baja', 'Media', 'Alta', 'Urgente']).optional(),
  assignedTo: optionalObjectId,
  resolutionNotes: z.string().trim().optional()
});

export const eventSchema = z.object({
  title: z.string({ required_error: 'El título es obligatorio' }).trim().min(2, 'El título es obligatorio'),
  description: z.string().optional(),
  startAt: z.coerce.date({ invalid_type_error: 'Fecha de inicio inválida' }),
  endAt: z.preprocess((v) => (v === null || v === '' ? undefined : v), z.coerce.date({ invalid_type_error: 'Fecha de fin inválida' }).optional()),
  venue: z.object({
    name: z.string().trim().optional(),
    address: z.string().trim().optional(),
    city: z.string().trim().optional(),
    lat: z.coerce.number().min(-90).max(90).optional(),
    lng: z.coerce.number().min(-180).max(180).optional()
  }).optional(),
  category: z.enum(['Visita Guiada', 'Exposicion', 'Feria Cultural', 'Taller', 'Recorrido Nocturno']).optional(),
  guideName: z.string().trim().optional(),
  monumentIds: z.array(objectIdString).optional(),
  tourRouteId: optionalObjectId,
  coverUrl: z.string().trim().optional(),
  capacity: z.coerce.number().int().min(1).optional(),
  eventStatus: z.enum(['draft', 'published', 'finished', 'cancelled']).optional()
}).superRefine((data, ctx) => {
  if (data.eventStatus === 'published' && !data.venue?.name) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['venue', 'name'],
      message: 'Un evento publicado requiere el nombre del lugar'
    });
  }
});
