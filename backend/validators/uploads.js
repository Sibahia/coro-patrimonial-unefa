import { z } from 'zod';

export const uploadSchema = z.object({
  folder: z.enum(['images', 'documents', 'audios', 'apks']).default('images')
});
