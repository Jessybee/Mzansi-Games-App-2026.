
import { storage } from "./storage";

export async function seed() {
  const scores = await storage.getScores();
  if (scores.length === 0) {
    await storage.createScore({ playerName: "Thabo", moves: 16, timeSeconds: 45 });
    await storage.createScore({ playerName: "Lerato", moves: 20, timeSeconds: 60 });
    await storage.createScore({ playerName: "Sipho", moves: 24, timeSeconds: 75 });
  }
}
