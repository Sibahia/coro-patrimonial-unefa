import { z } from 'zod';
import {
  geoPointSchema,
  imageListSchema,
  publicationStatusSchema,
  tagListSchema,
  visitInfoSchema
} from './common.js';

const baseHouseSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio').max(180),
  slug: z.string().trim().min(1).max(200).optional(),
  code: z.string().trim().min(1, 'El código es obligatorio').max(60),
  address: z.string().trim().max(220).optional(),
  constructionPeriod: z.string().trim().max(120).optional(),
  architecturalStyle: z.string().trim().max(120).optional(),
  heritageLevel: z.enum(['national', 'regional', 'local']).optional(),
  shortDescription: z.string().trim().max(280).optional(),
  history: z.string().trim().optional(),
  ownersHistory: z.string().trim().optional(),
  facadeImageUrl: z.string().trim().max(500).optional(),
  images: imageListSchema,
  location: geoPointSchema,
  visitInfo: visitInfoSchema,
  tags: tagListSchema,
  publicationStatus: publicationStatusSchema.optional(),
  isFeatured: z.boolean().optional()
});

export const createHouseSchema = baseHouseSchema;
export const updateHouseSchema = baseHouseSchema.partial();
