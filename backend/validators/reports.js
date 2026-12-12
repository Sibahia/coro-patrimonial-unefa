import { z } from 'zod';
import { geoPointSchema, imageListSchema, objectId } from './common.js';

const reporterSchema = z.object({
  name: z.string().trim().max(120).optional(),
  email: z.string().trim().toLowerCase().email('Email inválido').max(160).optional(),
  phone: z.string().trim().max(40).optional()
}).optional();

export const createReportSchema = z.object({
  title: z.string().trim().min(1, 'El título es obligatorio').max(180),
  description: z.string().trim().min(1, 'La descripción es obligatoria').max(2000),
  category: z.enum(['damage', 'cleaning', 'lighting', 'insecurity', 'accessibility', 'other']),
  placeType: z.enum(['pointOfInterest', 'heritageHouse', 'other']).optional(),
  placeId: objectId.optional().nullable(),
  location: geoPointSchema,
  images: imageListSchema,
  reporter: reporterSchema,
  priority: z.enum(['low', 'medium', 'high']).optional()
});

export const updateReportSchema = z.object({
  title: z.string().trim().min(1).max(180).optional(),
  description: z.string().trim().min(1).max(2000).optional(),
  category: z.enum(['damage', 'cleaning', 'lighting', 'insecurity', 'accessibility', 'other']).optional(),
  placeType: z.enum(['pointOfInterest', 'heritageHouse', 'other']).optional(),
  placeId: objectId.optional().nullable(),
  location: geoPointSchema,
  images: imageListSchema,
  reporter: reporterSchema,
  reportStatus: z.enum(['pending', 'reviewing', 'resolved', 'rejected']).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  resolutionNotes: z.string().trim().max(2000).optional()
});
