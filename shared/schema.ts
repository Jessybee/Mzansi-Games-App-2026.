import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const scores = pgTable("scores", {
  id: serial("id").primaryKey(),
  playerName: text("player_name").notNull(),
  moves: integer("moves").notNull(),
  timeSeconds: integer("time_seconds").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const flappyScores = pgTable("flappy_scores", {
  id: serial("id").primaryKey(),
  playerName: text("player_name").notNull(),
  score: integer("score").notNull(),
  level: integer("level").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const quizScores = pgTable("quiz_scores", {
  id: serial("id").primaryKey(),
  playerName: text("player_name").notNull(),
  theme: text("theme").notNull(),
  correctAnswers: integer("correct_answers").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  airtime: integer("airtime").notNull(),
  rank: text("rank").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const potjiekosScores = pgTable("potjiekos_scores", {
  id: serial("id").primaryKey(),
  playerName: text("player_name").notNull(),
  level: integer("level").notNull(),
  points: integer("points").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const logicPuzzleCompletions = pgTable("logic_puzzle_completions", {
  id: serial("id").primaryKey(),
  playerName: text("player_name").notNull(),
  puzzleCategory: text("puzzle_category").notNull(),
  puzzleId: text("puzzle_id").notNull(),
  puzzleName: text("puzzle_name").notNull(),
  moves: integer("moves"),
  timeSeconds: integer("time_seconds"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const rankRageScores = pgTable("rank_rage_scores", {
  id: serial("id").primaryKey(),
  playerName: text("player_name").notNull(),
  levelId: integer("level_id").notNull(),
  levelName: text("level_name").notNull(),
  moves: integer("moves").notNull(),
  par: integer("par").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertScoreSchema = createInsertSchema(scores).omit({ 
  id: true, 
  createdAt: true 
});

export const insertFlappyScoreSchema = createInsertSchema(flappyScores).omit({ 
  id: true, 
  createdAt: true 
});

export const insertQuizScoreSchema = createInsertSchema(quizScores).omit({ 
  id: true, 
  createdAt: true 
});

export const insertPotjiekosScoreSchema = createInsertSchema(potjiekosScores).omit({ 
  id: true, 
  createdAt: true 
});

export const insertLogicPuzzleCompletionSchema = createInsertSchema(logicPuzzleCompletions).omit({ 
  id: true, 
  createdAt: true 
});

export const insertRankRageScoreSchema = createInsertSchema(rankRageScores).omit({ 
  id: true, 
  createdAt: true 
});

export type Score = typeof scores.$inferSelect;
export type InsertScore = z.infer<typeof insertScoreSchema>;

export type FlappyScore = typeof flappyScores.$inferSelect;
export type InsertFlappyScore = z.infer<typeof insertFlappyScoreSchema>;

export type QuizScore = typeof quizScores.$inferSelect;
export type InsertQuizScore = z.infer<typeof insertQuizScoreSchema>;

export type PotjiekosScore = typeof potjiekosScores.$inferSelect;
export type InsertPotjiekosScore = z.infer<typeof insertPotjiekosScoreSchema>;

export type LogicPuzzleCompletion = typeof logicPuzzleCompletions.$inferSelect;
export type InsertLogicPuzzleCompletion = z.infer<typeof insertLogicPuzzleCompletionSchema>;

export type RankRageScore = typeof rankRageScores.$inferSelect;
export type InsertRankRageScore = z.infer<typeof insertRankRageScoreSchema>;
