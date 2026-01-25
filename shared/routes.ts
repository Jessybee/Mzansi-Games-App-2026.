import { z } from 'zod';
import { insertScoreSchema, scores, insertFlappyScoreSchema, flappyScores } from './schema';

export const api = {
  scores: {
    list: {
      method: 'GET' as const,
      path: '/api/scores',
      responses: {
        200: z.array(z.custom<typeof scores.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/scores',
      input: insertScoreSchema,
      responses: {
        201: z.custom<typeof scores.$inferSelect>(),
        400: z.object({ message: z.string() }),
      },
    },
  },
  flappyScores: {
    list: {
      method: 'GET' as const,
      path: '/api/flappy-scores',
      responses: {
        200: z.array(z.custom<typeof flappyScores.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/flappy-scores',
      input: insertFlappyScoreSchema,
      responses: {
        201: z.custom<typeof flappyScores.$inferSelect>(),
        400: z.object({ message: z.string() }),
      },
    },
  },
};
