import { z } from 'zod';
import {
  insertMoodEntrySchema,
  insertHabitSchema,
  insertTaskSchema,
  insertJournalEntrySchema,
  moodEntries,
  habits,
  tasks,
  journalEntries,
  habitLogs
} from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  moods: {
    list: {
      method: 'GET' as const,
      path: '/api/moods' as const,
      responses: {
        200: z.array(z.custom<typeof moodEntries.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/moods' as const,
      input: insertMoodEntrySchema,
      responses: {
        201: z.custom<typeof moodEntries.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    getStats: { // For analytics
      method: 'GET' as const,
      path: '/api/moods/stats' as const,
      responses: {
         200: z.array(z.object({
             date: z.string(),
             avgScore: z.number(),
             count: z.number()
         })),
      }
    }
  },
  habits: {
    list: {
      method: 'GET' as const,
      path: '/api/habits' as const,
      responses: {
        200: z.array(z.custom<typeof habits.$inferSelect & { logs: typeof habitLogs.$inferSelect[] }>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/habits' as const,
      input: insertHabitSchema,
      responses: {
        201: z.custom<typeof habits.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    log: { // Toggle completion or add log
      method: 'POST' as const,
      path: '/api/habits/:id/log' as const,
      input: z.object({ completedAt: z.string().optional() }).optional(),
      responses: {
        201: z.custom<typeof habitLogs.$inferSelect>(),
        200: z.object({ message: z.string() }), // For "un-completing" if we implement toggle
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/habits/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    }
  },
  tasks: {
    list: {
      method: 'GET' as const,
      path: '/api/tasks' as const,
      responses: {
        200: z.array(z.custom<typeof tasks.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/tasks' as const,
      input: insertTaskSchema,
      responses: {
        201: z.custom<typeof tasks.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PATCH' as const, // PATCH for partial updates
      path: '/api/tasks/:id' as const,
      input: insertTaskSchema.partial(),
      responses: {
        200: z.custom<typeof tasks.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/tasks/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  journal: {
    list: {
      method: 'GET' as const,
      path: '/api/journal' as const,
      responses: {
        200: z.array(z.custom<typeof journalEntries.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/journal' as const,
      input: insertJournalEntrySchema,
      responses: {
        201: z.custom<typeof journalEntries.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/journal/:id' as const,
      responses: {
        200: z.custom<typeof journalEntries.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
};

// ============================================
// REQUIRED: buildUrl helper
// ============================================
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
