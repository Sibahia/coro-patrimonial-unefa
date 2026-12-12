import { z } from 'zod';
import { imageListSchema, objectId, publicationStatusSchema } from './common.js';

const stopSchema = z.object({
  order: z.coerce.number().int().min(1),
  placeType: z.enum(['pointOfInterest', 'heritageHouse']),
  placeId: objectId,
  title: z.string().trim().min(1).max(180),
  notes: z.string().trim().max(500).optional(),
  estimatedMinutes: z.coerce.number().int().min(0).max(600).optional()
});

const baseRouteSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio').max(180),
  slug: z.string().trim().min(1).max(200).optional(),
  description: z.string().trim().optional(),
  theme: z.enum(['casonas', 'religioso', 'republicano', 'general']).optional(),
  durationMinutes: z.coerce.number().int().min(1).max(1440).optional(),
  distanceMeters: z.coerce.number().int().min(0).optional(),
  difficulty: z.enum(['easy', 'moderate', 'demanding']).optional(),
  stops: z.array(stopSchema).max(30).optional(),
  images: imageListSchema,
  publicationStatus: publicationStatusSchema.optional(),
  isFeatured: z.boolean().optional()
});

export const createRouteSchema = baseRouteSchema;
export const updateRouteSchema = baseRouteSchema.partial();
