import { z } from 'zod';

export const objectId = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'ID inválido');

export const idParamsSchema = z.object({ id: objectId });

// Las fichas públicas aceptan ObjectId o slug legible.
export const lookupParamsSchema = z.object({
  id: z.string().trim().min(1, 'El identificador es obligatorio').max(220)
});

export const geoPointSchema = z.object({
  type: z.literal('Point').optional(),
  coordinates: z
    .tuple([
      z.coerce.number().min(-180, 'Longitud inválida').max(180, 'Longitud inválida'),
      z.coerce.number().min(-90, 'Latitud inválida').max(90, 'Latitud inválida')
    ])
    .optional(),
  address: z.string().trim().max(220).optional()
}).optional();

export const visitInfoSchema = z.object({
  schedule: z.string().trim().max(180).optional(),
  ticketPrice: z.string().trim().max(120).optional(),
  accessibility: z.string().trim().max(180).optional(),
  website: z.string().trim().max(220).optional(),
  phone: z.string().trim().max(40).optional()
}).optional();

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  search: z.string().trim().optional(),
  includeDeleted: z.enum(['true', 'false']).optional()
});

export const publicationStatusSchema = z.enum(['draft', 'published', 'archived']);
export const imageListSchema = z.array(z.string().trim().min(1)).optional();
export const tagListSchema = z.array(z.string().trim().min(1).max(60)).optional();
