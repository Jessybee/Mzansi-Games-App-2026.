import { z } from 'zod';
import { insertScoreSchema, scores, insertFlappyScoreSchema, flappyScores, insertQuizScoreSchema, quizScores, insertPotjiekosScoreSchema, potjiekosScores, insertLogicPuzzleCompletionSchema, logicPuzzleCompletions, insertRankRageScoreSchema, rankRageScores } from './schema';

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
  quizScores: {
    list: {
      method: 'GET' as const,
      path: '/api/quiz-scores',
      responses: {
        200: z.array(z.custom<typeof quizScores.$inferSelect>()),
      },
    },
    listByTheme: {
      method: 'GET' as const,
      path: '/api/quiz-scores/:theme',
      responses: {
        200: z.array(z.custom<typeof quizScores.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/quiz-scores',
      input: insertQuizScoreSchema,
      responses: {
        201: z.custom<typeof quizScores.$inferSelect>(),
        400: z.object({ message: z.string() }),
      },
    },
  },
  potjiekosScores: {
    list: {
      method: 'GET' as const,
      path: '/api/potjiekos-scores',
      responses: {
        200: z.array(z.custom<typeof potjiekosScores.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/potjiekos-scores',
      input: insertPotjiekosScoreSchema,
      responses: {
        201: z.custom<typeof potjiekosScores.$inferSelect>(),
        400: z.object({ message: z.string() }),
      },
    },
  },
  logicPuzzles: {
    list: {
      method: 'GET' as const,
      path: '/api/logic-puzzle-completions',
      responses: {
        200: z.array(z.custom<typeof logicPuzzleCompletions.$inferSelect>()),
      },
    },
    leaderboard: {
      method: 'GET' as const,
      path: '/api/logic-puzzle-leaderboard',
      responses: {
        200: z.array(z.object({
          playerName: z.string(),
          puzzlesSolved: z.number(),
          puzzles: z.array(z.object({
            puzzleCategory: z.string(),
            puzzleId: z.string(),
            puzzleName: z.string(),
            moves: z.number().nullable(),
          })),
        })),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/logic-puzzle-completions',
      input: insertLogicPuzzleCompletionSchema,
      responses: {
        201: z.custom<typeof logicPuzzleCompletions.$inferSelect>(),
        400: z.object({ message: z.string() }),
      },
    },
  },
  rankRageScores: {
    list: {
      method: 'GET' as const,
      path: '/api/rank-rage-scores',
      responses: {
        200: z.array(z.custom<typeof rankRageScores.$inferSelect>()),
      },
    },
    leaderboard: {
      method: 'GET' as const,
      path: '/api/rank-rage-leaderboard',
      responses: {
        200: z.array(z.object({
          playerName: z.string(),
          levelsCompleted: z.number(),
          totalMoves: z.number(),
          totalPar: z.number(),
          efficiency: z.number(),
        })),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/rank-rage-scores',
      input: insertRankRageScoreSchema,
      responses: {
        201: z.custom<typeof rankRageScores.$inferSelect>(),
        400: z.object({ message: z.string() }),
      },
    },
  },
};
