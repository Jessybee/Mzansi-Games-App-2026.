import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get(api.scores.list.path, async (req, res) => {
    const scores = await storage.getScores();
    res.json(scores);
  });

  app.post(api.scores.create.path, async (req, res) => {
    try {
      const input = api.scores.create.input.parse(req.body);
      const score = await storage.createScore(input);
      res.status(201).json(score);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
        });
      }
      throw err;
    }
  });

  app.get(api.flappyScores.list.path, async (req, res) => {
    const scores = await storage.getFlappyScores();
    res.json(scores);
  });

  app.post(api.flappyScores.create.path, async (req, res) => {
    try {
      const input = api.flappyScores.create.input.parse(req.body);
      const score = await storage.createFlappyScore(input);
      res.status(201).json(score);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
        });
      }
      throw err;
    }
  });

  app.get(api.quizScores.list.path, async (req, res) => {
    const scores = await storage.getQuizScores();
    res.json(scores);
  });

  app.get('/api/quiz-scores/:theme', async (req, res) => {
    const theme = req.params.theme;
    const scores = await storage.getQuizScoresByTheme(theme);
    res.json(scores);
  });

  app.post(api.quizScores.create.path, async (req, res) => {
    try {
      const input = api.quizScores.create.input.parse(req.body);
      const score = await storage.createOrUpdateQuizScore(input);
      res.status(201).json(score);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
        });
      }
      throw err;
    }
  });

  app.get(api.potjiekosScores.list.path, async (req, res) => {
    const scores = await storage.getPotjiekosScores();
    res.json(scores);
  });

  app.post(api.potjiekosScores.create.path, async (req, res) => {
    try {
      const input = api.potjiekosScores.create.input.parse(req.body);
      const score = await storage.createOrUpdatePotjiekosScore(input);
      res.status(201).json(score);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
        });
      }
      throw err;
    }
  });

  app.get(api.logicPuzzles.list.path, async (req, res) => {
    const completions = await storage.getLogicPuzzleCompletions();
    res.json(completions);
  });

  app.get(api.logicPuzzles.leaderboard.path, async (req, res) => {
    const leaderboard = await storage.getLogicPuzzleLeaderboard();
    res.json(leaderboard);
  });

  app.post(api.logicPuzzles.create.path, async (req, res) => {
    try {
      const input = api.logicPuzzles.create.input.parse(req.body);
      const completion = await storage.createLogicPuzzleCompletion(input);
      res.status(201).json(completion);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
        });
      }
      throw err;
    }
  });

  app.get(api.rankRageScores.list.path, async (req, res) => {
    const scores = await storage.getRankRageScores();
    res.json(scores);
  });

  app.get(api.rankRageScores.leaderboard.path, async (req, res) => {
    const leaderboard = await storage.getRankRageLeaderboard();
    res.json(leaderboard);
  });

  app.post(api.rankRageScores.create.path, async (req, res) => {
    try {
      const input = api.rankRageScores.create.input.parse(req.body);
      const score = await storage.createOrUpdateRankRageScore(input);
      res.status(201).json(score);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
        });
      }
      throw err;
    }
  });

  return httpServer;
}
