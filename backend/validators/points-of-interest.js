import { z } from 'zod';
import {
  geoPointSchema,
  imageListSchema,
  publicationStatusSchema,
  tagListSchema,
  visitInfoSchema
} from './common.js';

export const poiCategories = ['plaza', 'iglesia', 'museo', 'monumento', 'teatro', 'mercado', 'otro'];

const basePoiSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio').max(180),
  slug: z.string().trim().min(1).max(200).optional(),
  category: z.enum(poiCategories),
  shortDescription: z.string().trim().max(280).optional(),
  description: z.string().trim().optional(),
  history: z.string().trim().optional(),
  location: geoPointSchema,
  images: imageListSchema,
  audioGuideUrl: z.string().trim().max(500).optional(),
  visitInfo: visitInfoSchema,
  tags: tagListSchema,
  publicationStatus: publicationStatusSchema.optional(),
  isFeatured: z.boolean().optional()
});

export const createPoiSchema = basePoiSchema;
export const updatePoiSchema = basePoiSchema.partial();
