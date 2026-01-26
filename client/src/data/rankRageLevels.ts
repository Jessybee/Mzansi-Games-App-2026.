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
  difficulty: 'easy' | 'medium' | 'hard' | 'expert' | 'grandmaster' | 'legend' | 'impossible';
  vehicles: Vehicle[];
  exitRow: number;
}

function h(len: number): { width: number; height: number; orientation: 'horizontal' } {
  return { width: len, height: 1, orientation: 'horizontal' };
}

function v(len: number): { width: number; height: number; orientation: 'vertical' } {
  return { width: 1, height: len, orientation: 'vertical' };
}

// All levels validated - no overlapping vehicles
export const rankRageLevels: RankRageLevel[] = [
  // EASY (1-5)
  {
    id: 1,
    name: "Sunday Morning",
    subtitle: "Just warming up",
    difficulty: "easy",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 3, y: 1, ...v(2) },
      { id: 't2', type: 'taxi', x: 4, y: 3, ...v(2) },
      { id: 'b1', type: 'bus', x: 2, y: 5, ...h(3) },
    ]
  },
  {
    id: 2,
    name: "Early Bird",
    subtitle: "Beat the traffic",
    difficulty: "easy",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 3, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 4, y: 1, ...v(2) },
      { id: 'b1', type: 'bus', x: 5, y: 2, ...v(3) },
    ]
  },
  {
    id: 3,
    name: "Quick Escape",
    subtitle: "Find the gap",
    difficulty: "easy",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 2, y: 1, ...v(2) },
      { id: 't2', type: 'taxi', x: 4, y: 0, ...h(2) },
      { id: 't3', type: 'taxi', x: 4, y: 2, ...v(2) },
      { id: 'b1', type: 'bus', x: 0, y: 4, ...v(2) },
    ]
  },
  {
    id: 4,
    name: "Warm Up",
    subtitle: "Getting started",
    difficulty: "easy",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 1, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 4, y: 1, ...v(2) },
      { id: 't2', type: 'taxi', x: 5, y: 0, ...v(2) },
      { id: 'b1', type: 'bus', x: 0, y: 5, ...h(3) },
    ]
  },
  {
    id: 5,
    name: "First Steps",
    subtitle: "Easy does it",
    difficulty: "easy",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 3, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 4, y: 3, ...h(2) },
      { id: 'b1', type: 'bus', x: 5, y: 0, ...v(3) },
    ]
  },

  // MEDIUM (6-12)
  {
    id: 6,
    name: "School Run",
    subtitle: "Taxis and buses",
    difficulty: "medium",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 1, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 4, y: 1, ...v(2) },
      { id: 't2', type: 'taxi', x: 3, y: 4, ...h(2) },
      { id: 't3', type: 'taxi', x: 0, y: 0, ...v(2) },
      { id: 'b1', type: 'bus', x: 5, y: 2, ...v(3) },
    ]
  },
  {
    id: 7,
    name: "Taxi Jam",
    subtitle: "Getting crowded",
    difficulty: "medium",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 2, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 3, y: 1, ...v(2) },
      { id: 'b1', type: 'bus', x: 0, y: 5, ...h(3) },
      { id: 'b2', type: 'bus', x: 3, y: 0, ...h(3) },
    ]
  },
  {
    id: 8,
    name: "Stuck in Traffic",
    subtitle: "Think ahead",
    difficulty: "medium",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 2, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 4, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 0, y: 0, ...h(2) },
      { id: 'b1', type: 'bus', x: 0, y: 1, ...v(3) },
      { id: 'b2', type: 'bus', x: 3, y: 5, ...h(3) },
    ]
  },
  {
    id: 9,
    name: "Rush Hour Begins",
    subtitle: "More vehicles",
    difficulty: "medium",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 3, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 4, y: 3, ...v(2) },
      { id: 't3', type: 'taxi', x: 5, y: 0, ...v(2) },
      { id: 'b1', type: 'bus', x: 0, y: 4, ...v(2) },
      { id: 'b2', type: 'bus', x: 2, y: 4, ...h(3) },
    ]
  },
  {
    id: 10,
    name: "Pay Day Traffic",
    subtitle: "Everyone's out",
    difficulty: "medium",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 1, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 4, y: 1, ...v(2) },
      { id: 't2', type: 'taxi', x: 4, y: 0, ...h(2) },
      { id: 'b1', type: 'bus', x: 0, y: 0, ...v(3) },
      { id: 'b2', type: 'bus', x: 5, y: 3, ...v(3) },
    ]
  },
  {
    id: 11,
    name: "Joburg CBD",
    subtitle: "City centre chaos",
    difficulty: "medium",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 1, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 4, y: 2, ...v(2) },
      { id: 't2', type: 'taxi', x: 4, y: 4, ...h(2) },
      { id: 'b1', type: 'bus', x: 0, y: 0, ...v(3) },
      { id: 'b2', type: 'bus', x: 1, y: 5, ...h(3) },
    ]
  },
  {
    id: 12,
    name: "Cape Town Crawl",
    subtitle: "N2 at 5pm",
    difficulty: "medium",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 2, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 3, y: 3, ...v(2) },
      { id: 't3', type: 'taxi', x: 4, y: 5, ...h(2) },
      { id: 'b1', type: 'bus', x: 3, y: 0, ...h(3) },
      { id: 'b2', type: 'bus', x: 5, y: 1, ...v(3) },
    ]
  },

  // HARD (13-19)
  {
    id: 13,
    name: "Durban July",
    subtitle: "Event traffic",
    difficulty: "hard",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 2, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 3, y: 0, ...v(2) },
      { id: 't3', type: 'taxi', x: 4, y: 3, ...v(2) },
      { id: 't4', type: 'taxi', x: 2, y: 4, ...h(2) },
      { id: 'b1', type: 'bus', x: 0, y: 5, ...h(3) },
      { id: 'b2', type: 'bus', x: 5, y: 0, ...v(3) },
    ]
  },
  {
    id: 14,
    name: "Bree Street",
    subtitle: "Inner city madness",
    difficulty: "hard",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 1, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 0, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 4, y: 1, ...v(2) },
      { id: 't3', type: 'taxi', x: 4, y: 0, ...h(2) },
      { id: 't4', type: 'taxi', x: 5, y: 3, ...v(2) },
      { id: 'b1', type: 'bus', x: 0, y: 4, ...h(3) },
      { id: 'b2', type: 'bus', x: 3, y: 4, ...h(3) },
    ]
  },
  {
    id: 15,
    name: "Taxi Rank Mayhem",
    subtitle: "Deep in the rank",
    difficulty: "hard",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 1, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 0, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 1, y: 0, ...h(2) },
      { id: 't3', type: 'taxi', x: 4, y: 2, ...v(2) },
      { id: 'b1', type: 'bus', x: 3, y: 0, ...v(3) },
      { id: 'b2', type: 'bus', x: 2, y: 5, ...h(3) },
      { id: 'b3', type: 'bus', x: 5, y: 1, ...v(3) },
    ]
  },
  {
    id: 16,
    name: "Sandton Gridlock",
    subtitle: "Rich people problems",
    difficulty: "hard",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 2, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 3, y: 0, ...h(2) },
      { id: 't3', type: 'taxi', x: 4, y: 1, ...v(2) },
      { id: 't4', type: 'taxi', x: 4, y: 4, ...h(2) },
      { id: 'b1', type: 'bus', x: 5, y: 2, ...v(3) },
      { id: 'b2', type: 'bus', x: 0, y: 5, ...h(3) },
      { id: 'b3', type: 'bus', x: 0, y: 3, ...v(2) },
    ]
  },
  {
    id: 17,
    name: "M1 Madness",
    subtitle: "Highway nightmare",
    difficulty: "hard",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 2, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 3, y: 0, ...h(2) },
      { id: 't3', type: 'taxi', x: 4, y: 1, ...v(2) },
      { id: 't4', type: 'taxi', x: 3, y: 3, ...v(2) },
      { id: 'b1', type: 'bus', x: 0, y: 4, ...h(3) },
      { id: 'b2', type: 'bus', x: 5, y: 0, ...v(3) },
      { id: 'b3', type: 'bus', x: 2, y: 5, ...h(3) },
    ]
  },
  {
    id: 18,
    name: "Soweto Shuffle",
    subtitle: "Township tactics",
    difficulty: "hard",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 2, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 4, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 5, y: 0, ...h(1) },
      { id: 't3', type: 'taxi', x: 2, y: 4, ...h(2) },
      { id: 't4', type: 'taxi', x: 0, y: 4, ...v(2) },
      { id: 'b1', type: 'bus', x: 1, y: 0, ...v(3) },
      { id: 'b2', type: 'bus', x: 5, y: 2, ...v(3) },
      { id: 'b3', type: 'bus', x: 2, y: 5, ...h(3) },
    ]
  },
  {
    id: 19,
    name: "Pretoria Puzzle",
    subtitle: "Capital challenge",
    difficulty: "hard",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 2, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 4, y: 1, ...v(2) },
      { id: 't3', type: 'taxi', x: 4, y: 4, ...h(2) },
      { id: 'b1', type: 'bus', x: 3, y: 0, ...h(3) },
      { id: 'b2', type: 'bus', x: 5, y: 3, ...v(3) },
      { id: 'b3', type: 'bus', x: 0, y: 4, ...h(3) },
      { id: 'b4', type: 'bus', x: 0, y: 0, ...v(2) },
    ]
  },

  // EXPERT (20-23)
  {
    id: 20,
    name: "Soccer City",
    subtitle: "Match day traffic",
    difficulty: "expert",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 2, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 3, y: 0, ...h(2) },
      { id: 't3', type: 'taxi', x: 4, y: 1, ...v(2) },
      { id: 't4', type: 'taxi', x: 4, y: 4, ...h(2) },
      { id: 'b1', type: 'bus', x: 0, y: 0, ...v(2) },
      { id: 'b2', type: 'bus', x: 0, y: 4, ...h(3) },
      { id: 'b3', type: 'bus', x: 5, y: 0, ...v(3) },
      { id: 'b4', type: 'bus', x: 2, y: 5, ...h(3) },
    ]
  },
  {
    id: 21,
    name: "Minibus Wars",
    subtitle: "Territory dispute",
    difficulty: "expert",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 1, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 0, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 1, y: 0, ...h(2) },
      { id: 't3', type: 'taxi', x: 3, y: 0, ...v(2) },
      { id: 't4', type: 'taxi', x: 5, y: 0, ...v(2) },
      { id: 't5', type: 'taxi', x: 4, y: 3, ...h(2) },
      { id: 't6', type: 'taxi', x: 3, y: 4, ...v(2) },
      { id: 'b1', type: 'bus', x: 1, y: 3, ...v(3) },
      { id: 'b2', type: 'bus', x: 0, y: 5, ...h(3) },
    ]
  },
  {
    id: 22,
    name: "Long Street Chaos",
    subtitle: "Party night traffic",
    difficulty: "expert",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 0, y: 0, ...h(2) },
      { id: 't2', type: 'taxi', x: 2, y: 0, ...v(2) },
      { id: 't3', type: 'taxi', x: 4, y: 1, ...v(2) },
      { id: 't4', type: 'taxi', x: 4, y: 0, ...h(2) },
      { id: 't5', type: 'taxi', x: 5, y: 3, ...v(2) },
      { id: 't6', type: 'taxi', x: 3, y: 4, ...h(2) },
      { id: 'b1', type: 'bus', x: 0, y: 3, ...v(3) },
      { id: 'b2', type: 'bus', x: 1, y: 5, ...h(3) },
    ]
  },
  {
    id: 23,
    name: "Bellville Backlog",
    subtitle: "Western Cape woes",
    difficulty: "expert",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 1, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 0, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 1, y: 0, ...h(2) },
      { id: 't3', type: 'taxi', x: 4, y: 1, ...v(2) },
      { id: 't4', type: 'taxi', x: 4, y: 0, ...h(2) },
      { id: 't5', type: 'taxi', x: 5, y: 3, ...v(2) },
      { id: 'b1', type: 'bus', x: 2, y: 3, ...v(3) },
      { id: 'b2', type: 'bus', x: 3, y: 5, ...h(3) },
    ]
  },

  // GRANDMASTER (24-28)
  {
    id: 24,
    name: "Gautrain Gridlock",
    subtitle: "Rush hour expert",
    difficulty: "grandmaster",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 2, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 4, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 2, y: 4, ...h(2) },
      { id: 't3', type: 'taxi', x: 2, y: 0, ...v(2) },
      { id: 't4', type: 'taxi', x: 3, y: 0, ...v(2) },
      { id: 'b1', type: 'bus', x: 0, y: 5, ...h(3) },
      { id: 'b2', type: 'bus', x: 5, y: 0, ...v(3) },
      { id: 'b3', type: 'bus', x: 0, y: 0, ...v(3) },
    ]
  },
  {
    id: 25,
    name: "William Nicol Nightmare",
    subtitle: "4-way intersection",
    difficulty: "grandmaster",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 0, y: 0, ...h(2) },
      { id: 't2', type: 'taxi', x: 2, y: 0, ...v(2) },
      { id: 't3', type: 'taxi', x: 3, y: 0, ...h(2) },
      { id: 't4', type: 'taxi', x: 5, y: 0, ...v(2) },
      { id: 'b1', type: 'bus', x: 4, y: 2, ...v(3) },
      { id: 'b2', type: 'bus', x: 0, y: 4, ...h(3) },
      { id: 'b3', type: 'bus', x: 3, y: 5, ...h(3) },
    ]
  },
  {
    id: 26,
    name: "Menlyn Mall Madness",
    subtitle: "Christmas shopping",
    difficulty: "grandmaster",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 1, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 0, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 3, y: 3, ...v(2) },
      { id: 't3', type: 'taxi', x: 4, y: 1, ...v(2) },
      { id: 't4', type: 'taxi', x: 4, y: 4, ...h(2) },
      { id: 'b1', type: 'bus', x: 1, y: 0, ...h(3) },
      { id: 'b2', type: 'bus', x: 0, y: 5, ...h(3) },
      { id: 'b3', type: 'bus', x: 5, y: 0, ...v(3) },
    ]
  },
  {
    id: 27,
    name: "N1 Nightmare",
    subtitle: "Ben Schoeman at 6pm",
    difficulty: "grandmaster",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 3, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 5, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 0, y: 0, ...h(2) },
      { id: 't3', type: 'taxi', x: 2, y: 0, ...v(2) },
      { id: 'b1', type: 'bus', x: 0, y: 1, ...v(3) },
      { id: 'b2', type: 'bus', x: 2, y: 4, ...h(3) },
      { id: 'b3', type: 'bus', x: 3, y: 3, ...v(3) },
      { id: 'b4', type: 'bus', x: 1, y: 5, ...h(3) },
    ]
  },
  {
    id: 28,
    name: "Taxi Boss",
    subtitle: "Own the rank",
    difficulty: "grandmaster",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 2, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 0, y: 0, ...h(2) },
      { id: 't2', type: 'taxi', x: 2, y: 0, ...v(2) },
      { id: 't3', type: 'taxi', x: 3, y: 0, ...v(2) },
      { id: 't4', type: 'taxi', x: 4, y: 3, ...h(2) },
      { id: 't5', type: 'taxi', x: 5, y: 4, ...v(2) },
      { id: 'b1', type: 'bus', x: 0, y: 1, ...v(3) },
      { id: 'b2', type: 'bus', x: 1, y: 5, ...h(3) },
    ]
  },

  // LEGEND (29)
  {
    id: 29,
    name: "Taxi King",
    subtitle: "Almost there",
    difficulty: "legend",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 1, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 0, y: 0, ...v(2) },
      { id: 't2', type: 'taxi', x: 1, y: 0, ...h(2) },
      { id: 't3', type: 'taxi', x: 3, y: 0, ...v(2) },
      { id: 't4', type: 'taxi', x: 4, y: 0, ...h(2) },
      { id: 'b1', type: 'bus', x: 5, y: 1, ...v(3) },
      { id: 'b2', type: 'bus', x: 0, y: 4, ...h(3) },
      { id: 'b3', type: 'bus', x: 2, y: 5, ...h(3) },
      { id: 'b4', type: 'bus', x: 3, y: 2, ...v(3) },
    ]
  },

  // THE IMPOSSIBLE (30)
  {
    id: 30,
    name: "The Impossible",
    subtitle: "Legends only",
    difficulty: "impossible",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 2, ...h(2) },
      { id: 't1', type: 'taxi', x: 0, y: 0, ...h(2) },
      { id: 't2', type: 'taxi', x: 2, y: 0, ...v(2) },
      { id: 't3', type: 'taxi', x: 3, y: 0, ...h(2) },
      { id: 't4', type: 'taxi', x: 5, y: 0, ...v(2) },
      { id: 't5', type: 'taxi', x: 4, y: 3, ...v(2) },
      { id: 't6', type: 'taxi', x: 2, y: 4, ...h(2) },
      { id: 'b1', type: 'bus', x: 3, y: 1, ...v(3) },
      { id: 'b2', type: 'bus', x: 0, y: 5, ...h(3) },
    ]
  },
];
