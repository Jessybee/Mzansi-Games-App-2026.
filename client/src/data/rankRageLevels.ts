export interface Vehicle {
  id: string;
  type: 'hero' | 'taxi' | 'bus' | 'obstacle';
  x: number;
  y: number;
  width: number;
  height: number;
  orientation: 'horizontal' | 'vertical';
}

export interface RankRageLevel {
  id: number;
  name: string;
  subtitle: string;
  difficulty: 'kids' | 'easy' | 'medium' | 'hard' | 'expert' | 'crazy';
  vehicles: Vehicle[];
  exitRow: number;
  par: number;
}

function h(len: number): { width: number; height: number; orientation: 'horizontal' } {
  return { width: len, height: 1, orientation: 'horizontal' };
}

function v(len: number): { width: number; height: number; orientation: 'vertical' } {
  return { width: 1, height: len, orientation: 'vertical' };
}

export const rankRageLevels: RankRageLevel[] = [
  // ==========================================
  // KIDS (1-6) - Super easy for beginners
  // ==========================================
  {
    id: 1,
    name: "First Drive",
    subtitle: "Learn the ropes",
    difficulty: "kids",
    par: 5,
    exitRow: 3,
    vehicles: [
      { id: 'hero', type: 'hero', x: 2, y: 3, ...h(2) },
      { id: 't1', type: 'taxi', x: 1, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 2, y: 0, ...h(2) },
      { id: 't3', type: 'taxi', x: 4, y: 0, ...h(2) },
      { id: 't4', type: 'taxi', x: 2, y: 1, ...h(2) },
      { id: 't5', type: 'taxi', x: 4, y: 1, ...v(2) },
      { id: 't6', type: 'taxi', x: 2, y: 4, ...v(2) },
      { id: 't7', type: 'taxi', x: 3, y: 4, ...h(2) },
      { id: 't8', type: 'taxi', x: 0, y: 5, ...h(2) },
      { id: 't9', type: 'taxi', x: 2, y: 5, ...h(2) },
    ]
  },
  {
    id: 2,
    name: "Sunday Stroll",
    subtitle: "Easy does it",
    difficulty: "kids",
    par: 6,
    exitRow: 3,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 3, ...h(2) },
      { id: 't1', type: 'taxi', x: 0, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 1, y: 0, ...h(2) },
      { id: 't3', type: 'taxi', x: 3, y: 0, ...h(2) },
      { id: 't4', type: 'taxi', x: 3, y: 1, ...v(2) },
      { id: 't5', type: 'taxi', x: 4, y: 1, ...h(2) },
      { id: 't6', type: 'taxi', x: 0, y: 4, ...v(2) },
      { id: 't7', type: 'taxi', x: 1, y: 4, ...v(2) },
      { id: 't8', type: 'taxi', x: 2, y: 4, ...v(2) },
      { id: 't9', type: 'taxi', x: 4, y: 3, ...v(2) },
      { id: 't10', type: 'taxi', x: 5, y: 3, ...v(2) },
      { id: 't11', type: 'taxi', x: 2, y: 5, ...h(2) },
    ]
  },
  {
    id: 3,
    name: "Quick Slide",
    subtitle: "Simple moves",
    difficulty: "kids",
    par: 6,
    exitRow: 3,
    vehicles: [
      { id: 'hero', type: 'hero', x: 2, y: 3, ...h(2) },
      { id: 't1', type: 'taxi', x: 0, y: 0, ...h(2) },
      { id: 't2', type: 'taxi', x: 2, y: 0, ...v(2) },
      { id: 't3', type: 'taxi', x: 3, y: 0, ...h(2) },
      { id: 't4', type: 'taxi', x: 0, y: 1, ...v(2) },
      { id: 't5', type: 'taxi', x: 1, y: 1, ...v(2) },
      { id: 't6', type: 'taxi', x: 4, y: 1, ...h(2) },
      { id: 't7', type: 'taxi', x: 1, y: 4, ...v(2) },
      { id: 't8', type: 'taxi', x: 2, y: 4, ...v(2) },
      { id: 't9', type: 'taxi', x: 3, y: 4, ...v(2) },
      { id: 't10', type: 'taxi', x: 4, y: 4, ...h(2) },
    ]
  },
  {
    id: 4,
    name: "Baby Steps",
    subtitle: "You got this",
    difficulty: "kids",
    par: 5,
    exitRow: 3,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 3, ...h(2) },
      { id: 't1', type: 'taxi', x: 0, y: 1, ...h(2) },
      { id: 't2', type: 'taxi', x: 3, y: 1, ...v(2) },
      { id: 't3', type: 'taxi', x: 5, y: 1, ...v(2) },
      { id: 't4', type: 'taxi', x: 0, y: 4, ...v(2) },
      { id: 't5', type: 'taxi', x: 1, y: 4, ...v(2) },
      { id: 't6', type: 'taxi', x: 2, y: 4, ...v(2) },
      { id: 't7', type: 'taxi', x: 4, y: 3, ...h(2) },
      { id: 't8', type: 'taxi', x: 4, y: 4, ...h(2) },
      { id: 't9', type: 'taxi', x: 1, y: 5, ...h(2) },
    ]
  },
  {
    id: 5,
    name: "Warm Up",
    subtitle: "Getting started",
    difficulty: "kids",
    par: 8,
    exitRow: 3,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 3, ...h(2) },
      { id: 't1', type: 'taxi', x: 1, y: 0, ...h(2) },
      { id: 't2', type: 'taxi', x: 1, y: 1, ...h(2) },
      { id: 't3', type: 'taxi', x: 4, y: 0, ...v(2) },
      { id: 't4', type: 'taxi', x: 5, y: 0, ...v(2) },
      { id: 't5', type: 'taxi', x: 0, y: 4, ...v(2) },
      { id: 't6', type: 'taxi', x: 1, y: 4, ...v(2) },
      { id: 't7', type: 'taxi', x: 2, y: 4, ...v(2) },
      { id: 't8', type: 'taxi', x: 3, y: 5, ...h(2) },
    ]
  },
  {
    id: 6,
    name: "Training Day",
    subtitle: "Almost there",
    difficulty: "kids",
    par: 8,
    exitRow: 3,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 3, ...h(2) },
      { id: 't1', type: 'taxi', x: 0, y: 0, ...h(2) },
      { id: 't2', type: 'taxi', x: 0, y: 1, ...h(2) },
      { id: 't3', type: 'taxi', x: 0, y: 2, ...h(2) },
      { id: 'b1', type: 'bus', x: 5, y: 0, ...v(3) },
      { id: 't4', type: 'taxi', x: 2, y: 4, ...v(2) },
      { id: 't5', type: 'taxi', x: 3, y: 4, ...h(2) },
      { id: 't6', type: 'taxi', x: 3, y: 5, ...h(2) },
    ]
  },

  // ==========================================
  // EASY (7-11)
  // ==========================================
  {
    id: 7,
    name: "Sunday Morning",
    subtitle: "Light traffic",
    difficulty: "easy",
    par: 13,
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 2, y: 0, ...h(2) },
      { id: 't2', type: 'taxi', x: 4, y: 0, ...v(2) },
      { id: 't3', type: 'taxi', x: 2, y: 1, ...v(2) },
      { id: 't4', type: 'taxi', x: 3, y: 1, ...v(2) },
      { id: 't5', type: 'taxi', x: 3, y: 3, ...v(2) },
      { id: 't6', type: 'taxi', x: 4, y: 3, ...v(2) },
      { id: 't7', type: 'taxi', x: 0, y: 4, ...v(2) },
      { id: 't8', type: 'taxi', x: 2, y: 4, ...v(2) },
      { id: 't9', type: 'taxi', x: 4, y: 5, ...h(2) },
    ]
  },
  {
    id: 8,
    name: "Early Bird",
    subtitle: "Beat the rush",
    difficulty: "easy",
    par: 13,
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 0, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 1, y: 0, ...h(2) },
      { id: 't3', type: 'taxi', x: 3, y: 0, ...h(2) },
      { id: 'b1', type: 'bus', x: 5, y: 0, ...v(3) },
      { id: 't4', type: 'taxi', x: 2, y: 1, ...h(2) },
      { id: 't5', type: 'taxi', x: 2, y: 2, ...v(2) },
      { id: 't6', type: 'taxi', x: 3, y: 2, ...v(2) },
      { id: 't7', type: 'taxi', x: 4, y: 2, ...v(2) },
      { id: 't8', type: 'taxi', x: 0, y: 3, ...h(2) },
      { id: 't9', type: 'taxi', x: 1, y: 4, ...h(2) },
      { id: 't10', type: 'taxi', x: 4, y: 4, ...v(2) },
    ]
  },
  {
    id: 9,
    name: "Quick Escape",
    subtitle: "Find the gap",
    difficulty: "easy",
    par: 13,
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 1, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 2, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 3, y: 0, ...v(2) },
      { id: 't3', type: 'taxi', x: 4, y: 0, ...h(2) },
      { id: 't4', type: 'taxi', x: 5, y: 1, ...v(2) },
      { id: 't5', type: 'taxi', x: 0, y: 1, ...h(2) },
      { id: 't6', type: 'taxi', x: 4, y: 2, ...v(2) },
      { id: 't7', type: 'taxi', x: 1, y: 3, ...v(2) },
      { id: 't8', type: 'taxi', x: 2, y: 3, ...h(2) },
      { id: 't9', type: 'taxi', x: 4, y: 4, ...v(2) },
      { id: 't10', type: 'taxi', x: 0, y: 5, ...h(2) },
    ]
  },
  {
    id: 10,
    name: "Rookie Route",
    subtitle: "Clear the path",
    difficulty: "easy",
    par: 11,
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 1, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 3, y: 1, ...v(2) },
      { id: 'b1', type: 'bus', x: 4, y: 0, ...v(3) },
      { id: 'b2', type: 'bus', x: 5, y: 0, ...v(3) },
      { id: 't2', type: 'taxi', x: 1, y: 3, ...h(2) },
      { id: 't3', type: 'taxi', x: 2, y: 4, ...v(2) },
      { id: 't4', type: 'taxi', x: 3, y: 5, ...h(2) },
      { id: 't5', type: 'taxi', x: 4, y: 4, ...h(2) },
    ]
  },
  {
    id: 11,
    name: "First Steps",
    subtitle: "Easy does it",
    difficulty: "easy",
    par: 12,
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 0, y: 0, ...v(2) },
      { id: 'b1', type: 'bus', x: 2, y: 0, ...v(3) },
      { id: 'b2', type: 'bus', x: 0, y: 3, ...v(3) },
      { id: 'b3', type: 'bus', x: 2, y: 3, ...h(3) },
      { id: 't2', type: 'taxi', x: 5, y: 2, ...v(2) },
      { id: 'b4', type: 'bus', x: 2, y: 4, ...h(3) },
      { id: 't3', type: 'taxi', x: 5, y: 4, ...v(2) },
    ]
  },

  // ==========================================
  // MEDIUM (12-14)
  // ==========================================
  {
    id: 12,
    name: "School Run",
    subtitle: "Taxis and buses",
    difficulty: "medium",
    par: 20,
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 1, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 0, y: 0, ...h(2) },
      { id: 't2', type: 'taxi', x: 2, y: 0, ...v(2) },
      { id: 'b1', type: 'bus', x: 3, y: 0, ...v(3) },
      { id: 't3', type: 'taxi', x: 4, y: 0, ...h(2) },
      { id: 't4', type: 'taxi', x: 0, y: 1, ...h(2) },
      { id: 't5', type: 'taxi', x: 4, y: 1, ...h(2) },
      { id: 't6', type: 'taxi', x: 0, y: 2, ...v(2) },
      { id: 't7', type: 'taxi', x: 5, y: 2, ...v(2) },
      { id: 't8', type: 'taxi', x: 1, y: 3, ...h(2) },
      { id: 't9', type: 'taxi', x: 1, y: 4, ...h(2) },
      { id: 't10', type: 'taxi', x: 0, y: 5, ...h(2) },
    ]
  },
  {
    id: 13,
    name: "Taxi Jam",
    subtitle: "Getting crowded",
    difficulty: "medium",
    par: 20,
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 3, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 2, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 3, y: 0, ...v(2) },
      { id: 't3', type: 'taxi', x: 4, y: 0, ...h(2) },
      { id: 't4', type: 'taxi', x: 0, y: 1, ...h(2) },
      { id: 't5', type: 'taxi', x: 5, y: 1, ...v(2) },
      { id: 'b1', type: 'bus', x: 0, y: 2, ...v(3) },
      { id: 't6', type: 'taxi', x: 2, y: 2, ...v(2) },
      { id: 't7', type: 'taxi', x: 3, y: 3, ...h(2) },
      { id: 'b2', type: 'bus', x: 5, y: 3, ...v(3) },
      { id: 'b3', type: 'bus', x: 0, y: 5, ...h(3) },
      { id: 't8', type: 'taxi', x: 3, y: 5, ...h(2) },
    ]
  },
  {
    id: 14,
    name: "Rush Hour",
    subtitle: "Think ahead",
    difficulty: "medium",
    par: 20,
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 0, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 1, y: 0, ...h(2) },
      { id: 't3', type: 'taxi', x: 3, y: 0, ...h(2) },
      { id: 't4', type: 'taxi', x: 1, y: 1, ...h(2) },
      { id: 't5', type: 'taxi', x: 3, y: 1, ...h(2) },
      { id: 't6', type: 'taxi', x: 5, y: 0, ...v(2) },
      { id: 't7', type: 'taxi', x: 2, y: 2, ...v(2) },
      { id: 't8', type: 'taxi', x: 3, y: 2, ...v(2) },
      { id: 't9', type: 'taxi', x: 4, y: 2, ...v(2) },
      { id: 't10', type: 'taxi', x: 0, y: 3, ...h(2) },
      { id: 't11', type: 'taxi', x: 1, y: 4, ...v(2) },
      { id: 'b1', type: 'bus', x: 2, y: 4, ...h(3) },
      { id: 'b2', type: 'bus', x: 2, y: 5, ...h(3) },
    ]
  },

  // ==========================================
  // HARD (15-19)
  // ==========================================
  {
    id: 15,
    name: "Durban July",
    subtitle: "Event traffic",
    difficulty: "hard",
    par: 25,
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 2, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 3, y: 0, ...h(2) },
      { id: 't3', type: 'taxi', x: 5, y: 0, ...v(2) },
      { id: 't4', type: 'taxi', x: 3, y: 1, ...v(2) },
      { id: 'b1', type: 'bus', x: 2, y: 3, ...h(3) },
      { id: 't5', type: 'taxi', x: 5, y: 2, ...v(2) },
      { id: 't6', type: 'taxi', x: 0, y: 3, ...v(2) },
      { id: 't7', type: 'taxi', x: 4, y: 4, ...v(2) },
      { id: 't8', type: 'taxi', x: 0, y: 5, ...h(2) },
      { id: 't9', type: 'taxi', x: 3, y: 5, ...v(2) },
      { id: 't10', type: 'taxi', x: 4, y: 5, ...h(2) },
    ]
  },
  {
    id: 16,
    name: "Bree Street",
    subtitle: "Inner city madness",
    difficulty: "hard",
    par: 26,
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 2, y: 2, ...h(2) },
      { id: 'b1', type: 'bus', x: 1, y: 0, ...v(3) },
      { id: 't1', type: 'taxi', x: 2, y: 0, ...h(2) },
      { id: 't2', type: 'taxi', x: 4, y: 0, ...h(2) },
      { id: 't3', type: 'taxi', x: 4, y: 1, ...v(2) },
      { id: 't4', type: 'taxi', x: 0, y: 3, ...h(2) },
      { id: 't5', type: 'taxi', x: 3, y: 3, ...v(2) },
      { id: 't6', type: 'taxi', x: 5, y: 3, ...v(2) },
      { id: 't7', type: 'taxi', x: 0, y: 5, ...h(2) },
      { id: 't8', type: 'taxi', x: 2, y: 5, ...h(2) },
      { id: 't9', type: 'taxi', x: 4, y: 4, ...h(2) },
    ]
  },
  {
    id: 17,
    name: "Taxi Rank Mayhem",
    subtitle: "Deep in the rank",
    difficulty: "hard",
    par: 26,
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 2, ...h(2) },
      { id: 'b1', type: 'bus', x: 0, y: 0, ...h(3) },
      { id: 't1', type: 'taxi', x: 3, y: 0, ...h(2) },
      { id: 't2', type: 'taxi', x: 2, y: 1, ...v(2) },
      { id: 'b2', type: 'bus', x: 3, y: 1, ...h(3) },
      { id: 't3', type: 'taxi', x: 4, y: 2, ...v(2) },
      { id: 't4', type: 'taxi', x: 5, y: 2, ...v(2) },
      { id: 't5', type: 'taxi', x: 0, y: 3, ...v(2) },
      { id: 't6', type: 'taxi', x: 1, y: 3, ...h(2) },
      { id: 't7', type: 'taxi', x: 1, y: 4, ...h(2) },
      { id: 't8', type: 'taxi', x: 3, y: 3, ...v(2) },
      { id: 't9', type: 'taxi', x: 5, y: 4, ...v(2) },
    ]
  },
  {
    id: 18,
    name: "Sandton Gridlock",
    subtitle: "Rich people problems",
    difficulty: "hard",
    par: 27,
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 0, y: 0, ...h(2) },
      { id: 't2', type: 'taxi', x: 2, y: 0, ...h(2) },
      { id: 't3', type: 'taxi', x: 4, y: 0, ...v(2) },
      { id: 't4', type: 'taxi', x: 0, y: 1, ...h(2) },
      { id: 't5', type: 'taxi', x: 2, y: 1, ...h(2) },
      { id: 't6', type: 'taxi', x: 2, y: 2, ...v(2) },
      { id: 't7', type: 'taxi', x: 3, y: 2, ...v(2) },
      { id: 't8', type: 'taxi', x: 4, y: 2, ...v(2) },
      { id: 't9', type: 'taxi', x: 0, y: 3, ...v(2) },
      { id: 't10', type: 'taxi', x: 5, y: 2, ...v(2) },
      { id: 't11', type: 'taxi', x: 1, y: 4, ...h(2) },
      { id: 't12', type: 'taxi', x: 3, y: 4, ...v(2) },
      { id: 'b1', type: 'bus', x: 3, y: 5, ...h(3) },
    ]
  },
  {
    id: 19,
    name: "M1 Madness",
    subtitle: "Highway nightmare",
    difficulty: "hard",
    par: 27,
    exitRow: 3,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 3, ...h(2) },
      { id: 't1', type: 'taxi', x: 0, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 1, y: 0, ...h(2) },
      { id: 't3', type: 'taxi', x: 3, y: 0, ...h(2) },
      { id: 't4', type: 'taxi', x: 5, y: 0, ...v(2) },
      { id: 't5', type: 'taxi', x: 1, y: 1, ...v(2) },
      { id: 't6', type: 'taxi', x: 3, y: 1, ...v(2) },
      { id: 't7', type: 'taxi', x: 4, y: 3, ...v(2) },
      { id: 't8', type: 'taxi', x: 5, y: 3, ...v(2) },
      { id: 't9', type: 'taxi', x: 0, y: 4, ...h(2) },
      { id: 't10', type: 'taxi', x: 2, y: 5, ...h(2) },
      { id: 't11', type: 'taxi', x: 4, y: 5, ...h(2) },
    ]
  },

  // ==========================================
  // EXPERT (20-24)
  // ==========================================
  {
    id: 20,
    name: "Soccer City",
    subtitle: "Match day traffic",
    difficulty: "expert",
    par: 31,
    exitRow: 3,
    vehicles: [
      { id: 'hero', type: 'hero', x: 1, y: 3, ...h(2) },
      { id: 'b1', type: 'bus', x: 0, y: 0, ...v(3) },
      { id: 't1', type: 'taxi', x: 2, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 3, y: 0, ...v(2) },
      { id: 't3', type: 'taxi', x: 4, y: 0, ...h(2) },
      { id: 't4', type: 'taxi', x: 4, y: 1, ...v(2) },
      { id: 't5', type: 'taxi', x: 5, y: 1, ...v(2) },
      { id: 't6', type: 'taxi', x: 0, y: 3, ...v(2) },
      { id: 't7', type: 'taxi', x: 1, y: 4, ...h(2) },
      { id: 't8', type: 'taxi', x: 3, y: 3, ...h(2) },
      { id: 't9', type: 'taxi', x: 3, y: 4, ...v(2) },
      { id: 't10', type: 'taxi', x: 0, y: 5, ...h(2) },
    ]
  },
  {
    id: 21,
    name: "Minibus Wars",
    subtitle: "Territory dispute",
    difficulty: "expert",
    par: 30,
    exitRow: 3,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 3, ...h(2) },
      { id: 'b1', type: 'bus', x: 0, y: 0, ...v(3) },
      { id: 't1', type: 'taxi', x: 1, y: 0, ...h(2) },
      { id: 't2', type: 'taxi', x: 3, y: 0, ...h(2) },
      { id: 'b2', type: 'bus', x: 1, y: 1, ...h(3) },
      { id: 't3', type: 'taxi', x: 5, y: 1, ...v(2) },
      { id: 't4', type: 'taxi', x: 2, y: 2, ...v(2) },
      { id: 't5', type: 'taxi', x: 3, y: 3, ...v(2) },
      { id: 't6', type: 'taxi', x: 4, y: 3, ...v(2) },
      { id: 't7', type: 'taxi', x: 0, y: 4, ...h(2) },
      { id: 't8', type: 'taxi', x: 2, y: 5, ...h(2) },
      { id: 't9', type: 'taxi', x: 4, y: 5, ...h(2) },
    ]
  },
  {
    id: 22,
    name: "Long Street Chaos",
    subtitle: "Party night traffic",
    difficulty: "expert",
    par: 30,
    exitRow: 3,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 3, ...h(2) },
      { id: 'b1', type: 'bus', x: 0, y: 0, ...v(3) },
      { id: 'b2', type: 'bus', x: 1, y: 0, ...h(3) },
      { id: 't1', type: 'taxi', x: 3, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 5, y: 0, ...v(2) },
      { id: 't3', type: 'taxi', x: 4, y: 3, ...v(2) },
      { id: 't4', type: 'taxi', x: 0, y: 4, ...v(2) },
      { id: 't5', type: 'taxi', x: 1, y: 4, ...h(2) },
      { id: 't6', type: 'taxi', x: 3, y: 3, ...v(2) },
      { id: 't7', type: 'taxi', x: 5, y: 4, ...v(2) },
      { id: 't8', type: 'taxi', x: 0, y: 5, ...h(2) },
      { id: 't9', type: 'taxi', x: 2, y: 5, ...h(2) },
    ]
  },
  {
    id: 23,
    name: "Bellville Backlog",
    subtitle: "Western Cape woes",
    difficulty: "expert",
    par: 30,
    exitRow: 3,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 3, ...h(2) },
      { id: 'b1', type: 'bus', x: 0, y: 0, ...v(3) },
      { id: 't1', type: 'taxi', x: 1, y: 0, ...h(2) },
      { id: 't2', type: 'taxi', x: 3, y: 0, ...h(2) },
      { id: 't3', type: 'taxi', x: 3, y: 1, ...v(2) },
      { id: 't4', type: 'taxi', x: 4, y: 1, ...h(2) },
      { id: 't5', type: 'taxi', x: 0, y: 4, ...v(2) },
      { id: 't6', type: 'taxi', x: 1, y: 4, ...v(2) },
      { id: 't7', type: 'taxi', x: 2, y: 4, ...h(2) },
      { id: 't8', type: 'taxi', x: 4, y: 3, ...h(2) },
      { id: 't9', type: 'taxi', x: 4, y: 4, ...v(2) },
      { id: 't10', type: 'taxi', x: 5, y: 4, ...v(2) },
      { id: 'b2', type: 'bus', x: 0, y: 5, ...h(3) },
    ]
  },
  {
    id: 24,
    name: "Gautrain Gridlock",
    subtitle: "Rush hour expert",
    difficulty: "expert",
    par: 35,
    exitRow: 3,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 3, ...h(2) },
      { id: 'b1', type: 'bus', x: 0, y: 0, ...h(3) },
      { id: 't1', type: 'taxi', x: 3, y: 0, ...h(2) },
      { id: 't2', type: 'taxi', x: 5, y: 0, ...v(2) },
      { id: 't3', type: 'taxi', x: 0, y: 1, ...h(2) },
      { id: 'b2', type: 'bus', x: 2, y: 1, ...h(3) },
      { id: 't4', type: 'taxi', x: 0, y: 4, ...v(2) },
      { id: 't5', type: 'taxi', x: 1, y: 5, ...h(2) },
      { id: 't6', type: 'taxi', x: 2, y: 3, ...v(2) },
      { id: 't7', type: 'taxi', x: 3, y: 4, ...h(2) },
      { id: 't8', type: 'taxi', x: 4, y: 3, ...v(2) },
      { id: 't9', type: 'taxi', x: 5, y: 4, ...v(2) },
    ]
  },

  // ==========================================
  // CRAZY (25-29)
  // ==========================================
  {
    id: 25,
    name: "N1 Nightmare",
    subtitle: "Ben Schoeman at 6pm",
    difficulty: "crazy",
    par: 42,
    exitRow: 3,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 3, ...h(2) },
      { id: 't1', type: 'taxi', x: 0, y: 0, ...h(2) },
      { id: 't2', type: 'taxi', x: 2, y: 0, ...v(2) },
      { id: 't3', type: 'taxi', x: 3, y: 0, ...v(2) },
      { id: 't4', type: 'taxi', x: 4, y: 0, ...h(2) },
      { id: 't5', type: 'taxi', x: 5, y: 1, ...v(2) },
      { id: 't6', type: 'taxi', x: 0, y: 4, ...v(2) },
      { id: 't7', type: 'taxi', x: 1, y: 4, ...v(2) },
      { id: 't8', type: 'taxi', x: 2, y: 3, ...v(2) },
      { id: 't9', type: 'taxi', x: 2, y: 5, ...h(2) },
      { id: 't10', type: 'taxi', x: 4, y: 5, ...h(2) },
      { id: 't11', type: 'taxi', x: 4, y: 3, ...h(2) },
      { id: 't12', type: 'taxi', x: 5, y: 4, ...v(2) },
    ]
  },
  {
    id: 26,
    name: "Menlyn Madness",
    subtitle: "Christmas shopping",
    difficulty: "crazy",
    par: 38,
    exitRow: 3,
    vehicles: [
      { id: 'hero', type: 'hero', x: 2, y: 3, ...h(2) },
      { id: 'b1', type: 'bus', x: 0, y: 0, ...v(3) },
      { id: 't1', type: 'taxi', x: 1, y: 1, ...v(2) },
      { id: 't2', type: 'taxi', x: 2, y: 0, ...v(2) },
      { id: 't3', type: 'taxi', x: 3, y: 0, ...v(2) },
      { id: 't4', type: 'taxi', x: 4, y: 0, ...h(2) },
      { id: 't5', type: 'taxi', x: 4, y: 1, ...v(2) },
      { id: 't6', type: 'taxi', x: 0, y: 4, ...h(2) },
      { id: 't7', type: 'taxi', x: 2, y: 4, ...v(2) },
      { id: 't8', type: 'taxi', x: 4, y: 3, ...v(2) },
      { id: 't9', type: 'taxi', x: 5, y: 3, ...v(2) },
      { id: 't10', type: 'taxi', x: 0, y: 5, ...h(2) },
      { id: 't11', type: 'taxi', x: 3, y: 5, ...h(2) },
    ]
  },
  {
    id: 27,
    name: "Taxi Boss",
    subtitle: "Own the rank",
    difficulty: "crazy",
    par: 45,
    exitRow: 3,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 3, ...h(2) },
      { id: 'b1', type: 'bus', x: 0, y: 0, ...v(3) },
      { id: 'b2', type: 'bus', x: 1, y: 0, ...h(3) },
      { id: 'b3', type: 'bus', x: 1, y: 1, ...h(3) },
      { id: 't1', type: 'taxi', x: 4, y: 1, ...v(2) },
      { id: 't2', type: 'taxi', x: 0, y: 4, ...h(2) },
      { id: 't3', type: 'taxi', x: 2, y: 3, ...v(2) },
      { id: 't4', type: 'taxi', x: 3, y: 3, ...v(2) },
      { id: 't5', type: 'taxi', x: 4, y: 3, ...v(2) },
      { id: 't6', type: 'taxi', x: 5, y: 3, ...v(2) },
      { id: 't7', type: 'taxi', x: 1, y: 5, ...h(2) },
      { id: 't8', type: 'taxi', x: 4, y: 4, ...h(2) },
    ]
  },
  {
    id: 28,
    name: "Soweto Shuffle",
    subtitle: "Township tactics",
    difficulty: "crazy",
    par: 38,
    exitRow: 3,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 3, ...h(2) },
      { id: 't1', type: 'taxi', x: 0, y: 0, ...h(2) },
      { id: 't2', type: 'taxi', x: 2, y: 0, ...h(2) },
      { id: 't3', type: 'taxi', x: 4, y: 0, ...v(2) },
      { id: 't4', type: 'taxi', x: 5, y: 0, ...v(2) },
      { id: 't5', type: 'taxi', x: 0, y: 1, ...h(2) },
      { id: 't6', type: 'taxi', x: 2, y: 1, ...h(2) },
      { id: 't7', type: 'taxi', x: 0, y: 4, ...v(2) },
      { id: 't8', type: 'taxi', x: 1, y: 4, ...v(2) },
      { id: 't9', type: 'taxi', x: 2, y: 4, ...h(2) },
      { id: 't10', type: 'taxi', x: 4, y: 3, ...v(2) },
      { id: 't11', type: 'taxi', x: 5, y: 3, ...v(2) },
      { id: 't12', type: 'taxi', x: 4, y: 5, ...h(2) },
    ]
  },
  {
    id: 29,
    name: "The Impossible",
    subtitle: "Legends only",
    difficulty: "crazy",
    par: 38,
    exitRow: 3,
    vehicles: [
      { id: 'hero', type: 'hero', x: 1, y: 3, ...h(2) },
      { id: 't1', type: 'taxi', x: 0, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 2, y: 0, ...v(2) },
      { id: 't3', type: 'taxi', x: 3, y: 0, ...h(2) },
      { id: 't4', type: 'taxi', x: 5, y: 0, ...v(2) },
      { id: 't5', type: 'taxi', x: 3, y: 1, ...h(2) },
      { id: 't6', type: 'taxi', x: 0, y: 2, ...v(2) },
      { id: 't7', type: 'taxi', x: 5, y: 2, ...v(2) },
      { id: 't8', type: 'taxi', x: 0, y: 4, ...h(2) },
      { id: 't9', type: 'taxi', x: 2, y: 4, ...h(2) },
      { id: 't10', type: 'taxi', x: 4, y: 3, ...v(2) },
      { id: 't11', type: 'taxi', x: 5, y: 4, ...v(2) },
    ]
  },
];
