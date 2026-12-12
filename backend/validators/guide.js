import { z } from 'zod';

export const guideChatSchema = z.object({
  message: z.string().trim().min(1, 'Escribe una pregunta').max(1000, 'La pregunta es demasiado larga'),
  sessionId: z.string().trim().min(1).max(100).optional(),
  language: z.enum(['es', 'en']).optional()
});
