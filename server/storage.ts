import { db } from "./db";
import { scores, flappyScores, quizScores, potjiekosScores, logicPuzzleCompletions, type InsertScore, type Score, type InsertFlappyScore, type FlappyScore, type InsertQuizScore, type QuizScore, type InsertPotjiekosScore, type PotjiekosScore, type InsertLogicPuzzleCompletion, type LogicPuzzleCompletion } from "@shared/schema";
import { desc, asc, eq, and, sql } from "drizzle-orm";

export interface LogicPuzzleLeaderboardEntry {
  playerName: string;
  puzzlesSolved: number;
  puzzles: Array<{
    puzzleCategory: string;
    puzzleId: string;
    puzzleName: string;
    moves: number | null;
  }>;
}

export interface IStorage {
  getScores(): Promise<Score[]>;
  createScore(score: InsertScore): Promise<Score>;
  getFlappyScores(): Promise<FlappyScore[]>;
  createFlappyScore(score: InsertFlappyScore): Promise<FlappyScore>;
  getQuizScores(): Promise<QuizScore[]>;
  getQuizScoresByTheme(theme: string): Promise<QuizScore[]>;
  createOrUpdateQuizScore(score: InsertQuizScore): Promise<QuizScore>;
  getPotjiekosScores(): Promise<PotjiekosScore[]>;
  createOrUpdatePotjiekosScore(score: InsertPotjiekosScore): Promise<PotjiekosScore>;
  getLogicPuzzleCompletions(): Promise<LogicPuzzleCompletion[]>;
  getLogicPuzzleLeaderboard(): Promise<LogicPuzzleLeaderboardEntry[]>;
  createLogicPuzzleCompletion(completion: InsertLogicPuzzleCompletion): Promise<LogicPuzzleCompletion>;
}

export class DatabaseStorage implements IStorage {
  async getScores(): Promise<Score[]> {
    return await db.select()
      .from(scores)
      .orderBy(asc(scores.moves), asc(scores.timeSeconds))
      .limit(10);
  }

  async createScore(insertScore: InsertScore): Promise<Score> {
    const [score] = await db.insert(scores)
      .values(insertScore)
      .returning();
    return score;
  }

  async getFlappyScores(): Promise<FlappyScore[]> {
    return await db.select()
      .from(flappyScores)
      .orderBy(desc(flappyScores.score))
      .limit(10);
  }

  async createFlappyScore(insertScore: InsertFlappyScore): Promise<FlappyScore> {
    const [score] = await db.insert(flappyScores)
      .values(insertScore)
      .returning();
    return score;
  }

  async getQuizScores(): Promise<QuizScore[]> {
    const result = await db.execute(sql`
      SELECT DISTINCT ON (player_name, theme) 
        id, player_name as "playerName", theme, correct_answers as "correctAnswers", 
        total_questions as "totalQuestions", airtime, rank, created_at as "createdAt"
      FROM quiz_scores
      ORDER BY player_name, theme, airtime DESC, id DESC
    `);
    
    const rows = result.rows as QuizScore[];
    return rows
      .sort((a, b) => b.airtime - a.airtime)
      .slice(0, 10);
  }

  async getQuizScoresByTheme(theme: string): Promise<QuizScore[]> {
    const result = await db.execute(sql`
      SELECT DISTINCT ON (player_name) 
        id, player_name as "playerName", theme, correct_answers as "correctAnswers", 
        total_questions as "totalQuestions", airtime, rank, created_at as "createdAt"
      FROM quiz_scores
      WHERE theme = ${theme}
      ORDER BY player_name, airtime DESC, id DESC
    `);
    
    const rows = result.rows as QuizScore[];
    return rows
      .sort((a, b) => b.airtime - a.airtime)
      .slice(0, 10);
  }

  async createOrUpdateQuizScore(insertScore: InsertQuizScore): Promise<QuizScore> {
    const [score] = await db.insert(quizScores)
      .values(insertScore)
      .returning();
    return score;
  }

  async getPotjiekosScores(): Promise<PotjiekosScore[]> {
    const result = await db.execute(sql`
      SELECT DISTINCT ON (player_name) 
        id, player_name as "playerName", level, points, created_at as "createdAt"
      FROM potjiekos_scores
      ORDER BY player_name, level DESC, points DESC, id DESC
    `);
    
    const rows = result.rows as PotjiekosScore[];
    return rows
      .sort((a, b) => b.level - a.level || b.points - a.points)
      .slice(0, 10);
  }

  async createOrUpdatePotjiekosScore(insertScore: InsertPotjiekosScore): Promise<PotjiekosScore> {
    const [score] = await db.insert(potjiekosScores)
      .values(insertScore)
      .returning();
    return score;
  }

  async getLogicPuzzleCompletions(): Promise<LogicPuzzleCompletion[]> {
    return await db.select()
      .from(logicPuzzleCompletions)
      .orderBy(desc(logicPuzzleCompletions.createdAt));
  }

  async getLogicPuzzleLeaderboard(): Promise<LogicPuzzleLeaderboardEntry[]> {
    const result = await db.execute(sql`
      SELECT DISTINCT ON (player_name, puzzle_category, puzzle_id)
        player_name as "playerName",
        puzzle_category as "puzzleCategory", 
        puzzle_id as "puzzleId",
        puzzle_name as "puzzleName",
        moves
      FROM logic_puzzle_completions
      ORDER BY player_name, puzzle_category, puzzle_id, 
        CASE WHEN moves IS NOT NULL THEN moves ELSE 999999 END ASC,
        id DESC
    `);

    const rows = result.rows as Array<{
      playerName: string;
      puzzleCategory: string;
      puzzleId: string;
      puzzleName: string;
      moves: number | null;
    }>;

    const playerMap = new Map<string, LogicPuzzleLeaderboardEntry>();
    
    for (const row of rows) {
      if (!playerMap.has(row.playerName)) {
        playerMap.set(row.playerName, {
          playerName: row.playerName,
          puzzlesSolved: 0,
          puzzles: [],
        });
      }
      const entry = playerMap.get(row.playerName)!;
      entry.puzzlesSolved++;
      entry.puzzles.push({
        puzzleCategory: row.puzzleCategory,
        puzzleId: row.puzzleId,
        puzzleName: row.puzzleName,
        moves: row.moves,
      });
    }

    return Array.from(playerMap.values())
      .sort((a, b) => b.puzzlesSolved - a.puzzlesSolved)
      .slice(0, 10);
  }

  async createLogicPuzzleCompletion(insertCompletion: InsertLogicPuzzleCompletion): Promise<LogicPuzzleCompletion> {
    const [completion] = await db.insert(logicPuzzleCompletions)
      .values(insertCompletion)
      .returning();
    return completion;
  }
}

export const storage = new DatabaseStorage();
