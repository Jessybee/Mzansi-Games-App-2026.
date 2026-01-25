import { db } from "./db";
import { scores, flappyScores, type InsertScore, type Score, type InsertFlappyScore, type FlappyScore } from "@shared/schema";
import { desc, asc } from "drizzle-orm";

export interface IStorage {
  getScores(): Promise<Score[]>;
  createScore(score: InsertScore): Promise<Score>;
  getFlappyScores(): Promise<FlappyScore[]>;
  createFlappyScore(score: InsertFlappyScore): Promise<FlappyScore>;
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
}

export const storage = new DatabaseStorage();
