import { db } from "./db";
import { scores, flappyScores, quizScores, type InsertScore, type Score, type InsertFlappyScore, type FlappyScore, type InsertQuizScore, type QuizScore } from "@shared/schema";
import { desc, asc, eq, and, sql } from "drizzle-orm";

export interface IStorage {
  getScores(): Promise<Score[]>;
  createScore(score: InsertScore): Promise<Score>;
  getFlappyScores(): Promise<FlappyScore[]>;
  createFlappyScore(score: InsertFlappyScore): Promise<FlappyScore>;
  getQuizScores(): Promise<QuizScore[]>;
  getQuizScoresByTheme(theme: string): Promise<QuizScore[]>;
  createOrUpdateQuizScore(score: InsertQuizScore): Promise<QuizScore>;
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
    const subquery = db
      .select({
        playerName: quizScores.playerName,
        theme: quizScores.theme,
        maxAirtime: sql<number>`MAX(${quizScores.airtime})`.as('max_airtime'),
      })
      .from(quizScores)
      .groupBy(quizScores.playerName, quizScores.theme)
      .as('best_scores');

    return await db
      .select({
        id: quizScores.id,
        playerName: quizScores.playerName,
        theme: quizScores.theme,
        correctAnswers: quizScores.correctAnswers,
        totalQuestions: quizScores.totalQuestions,
        airtime: quizScores.airtime,
        rank: quizScores.rank,
        createdAt: quizScores.createdAt,
      })
      .from(quizScores)
      .innerJoin(
        subquery,
        and(
          eq(quizScores.playerName, subquery.playerName),
          eq(quizScores.theme, subquery.theme),
          eq(quizScores.airtime, subquery.maxAirtime)
        )
      )
      .orderBy(desc(quizScores.airtime))
      .limit(50);
  }

  async getQuizScoresByTheme(theme: string): Promise<QuizScore[]> {
    const subquery = db
      .select({
        playerName: quizScores.playerName,
        maxAirtime: sql<number>`MAX(${quizScores.airtime})`.as('max_airtime'),
      })
      .from(quizScores)
      .where(eq(quizScores.theme, theme))
      .groupBy(quizScores.playerName)
      .as('best_scores');

    return await db
      .select({
        id: quizScores.id,
        playerName: quizScores.playerName,
        theme: quizScores.theme,
        correctAnswers: quizScores.correctAnswers,
        totalQuestions: quizScores.totalQuestions,
        airtime: quizScores.airtime,
        rank: quizScores.rank,
        createdAt: quizScores.createdAt,
      })
      .from(quizScores)
      .innerJoin(
        subquery,
        and(
          eq(quizScores.playerName, subquery.playerName),
          eq(quizScores.airtime, subquery.maxAirtime)
        )
      )
      .where(eq(quizScores.theme, theme))
      .orderBy(desc(quizScores.airtime))
      .limit(10);
  }

  async createOrUpdateQuizScore(insertScore: InsertQuizScore): Promise<QuizScore> {
    const [score] = await db.insert(quizScores)
      .values(insertScore)
      .returning();
    return score;
  }
}

export const storage = new DatabaseStorage();
