import { z } from 'zod';
import { calculateRequestSchema, calculateResponseSchema, calculations } from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  internal: z.object({ message: z.string() })
};

export const api = {
  salary: {
    calculate: {
      method: 'POST' as const,
      path: '/api/calculate' as const,
      input: calculateRequestSchema,
      responses: {
        200: calculateResponseSchema,
        400: errorSchemas.validation
      }
    },
    history: {
      method: 'GET' as const,
      path: '/api/history' as const,
      responses: {
        200: z.array(z.custom<typeof calculations.$inferSelect>())
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}