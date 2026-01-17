import { z } from 'zod';
import { insertDocumentSchema, documents, conversations, messages } from './schema';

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

export const api = {
  documents: {
    list: {
      method: 'GET' as const,
      path: '/api/documents',
      responses: {
        200: z.array(z.custom<typeof documents.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/documents',
      input: insertDocumentSchema,
      responses: {
        201: z.custom<typeof documents.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/documents/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
    search: { // Simple search for testing RAG retrieval manually
      method: 'GET' as const,
      path: '/api/documents/search',
      input: z.object({ query: z.string() }),
      responses: {
        200: z.array(z.custom<typeof documents.$inferSelect>()),
      },
    }
  },
  chat: {
    // We'll use a custom chat endpoint that handles RAG
    send: {
      method: 'POST' as const,
      path: '/api/chat/:conversationId/message',
      input: z.object({
        content: z.string(),
      }),
      responses: {
        200: z.custom<typeof messages.$inferSelect>(), // Returns the assistant's response message
        404: errorSchemas.notFound,
      },
    },
    createConversation: {
      method: 'POST' as const,
      path: '/api/chat/conversations',
      input: z.object({ title: z.string().optional() }),
      responses: {
        201: z.custom<typeof conversations.$inferSelect>(),
      },
    },
    listConversations: {
      method: 'GET' as const,
      path: '/api/chat/conversations',
      responses: {
        200: z.array(z.custom<typeof conversations.$inferSelect>()),
      },
    },
    getConversation: {
      method: 'GET' as const,
      path: '/api/chat/conversations/:id',
      responses: {
        200: z.object({
          conversation: z.custom<typeof conversations.$inferSelect>(),
          messages: z.array(z.custom<typeof messages.$inferSelect>()),
        }),
        404: errorSchemas.notFound,
      },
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
