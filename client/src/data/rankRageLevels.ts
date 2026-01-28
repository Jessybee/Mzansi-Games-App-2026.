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
  // EASY PACK - Levels 1-4
  {
    id: 1,
    name: "First Steps",
    subtitle: "Learn the basics",
    difficulty: "easy",
    exitRow: 2,
    par: 8,
    vehicles: [
      { id: "hero", type: "hero", x: 0, y: 2, ...h(2) },
      { id: "v1", type: "taxi", x: 1, y: 0, ...v(2) },
      { id: "h2", type: "taxi", x: 2, y: 0, ...h(2) },
      { id: "v3", type: "taxi", x: 4, y: 0, ...v(2) },
      { id: "v4", type: "taxi", x: 5, y: 0, ...v(2) },
      { id: "v5", type: "taxi", x: 2, y: 2, ...v(2) },
      { id: "v6", type: "taxi", x: 3, y: 2, ...v(2) },
      { id: "v7", type: "taxi", x: 2, y: 4, ...v(2) },
      { id: "v8", type: "taxi", x: 3, y: 4, ...v(2) },
      { id: "h9", type: "taxi", x: 4, y: 4, ...h(2) }
    ]
  },
  {
    id: 2,
    name: "Morning Rush",
    subtitle: "Traffic is building up",
    difficulty: "easy",
    exitRow: 2,
    par: 12,
    vehicles: [
      { id: "hero", type: "hero", x: 0, y: 2, ...h(2) },
      { id: "v1", type: "taxi", x: 0, y: 0, ...v(2) },
      { id: "h2", type: "taxi", x: 1, y: 0, ...h(2) },
      { id: "h3", type: "taxi", x: 3, y: 0, ...h(2) },
      { id: "v4", type: "taxi", x: 5, y: 0, ...v(2) },
      { id: "h5", type: "taxi", x: 1, y: 1, ...h(2) },
      { id: "h6", type: "taxi", x: 3, y: 1, ...h(2) },
      { id: "v7", type: "taxi", x: 2, y: 2, ...v(2) },
      { id: "v8", type: "taxi", x: 3, y: 2, ...v(2) },
      { id: "v9", type: "taxi", x: 4, y: 2, ...v(2) },
      { id: "v10", type: "taxi", x: 5, y: 4, ...v(2) },
      { id: "h11", type: "taxi", x: 0, y: 3, ...h(2) },
      { id: "h12", type: "taxi", x: 1, y: 4, ...h(2) },
      { id: "v13", type: "taxi", x: 4, y: 4, ...v(2) }
    ]
  },
  {
    id: 3,
    name: "Side Street",
    subtitle: "Find your way through",
    difficulty: "easy",
    exitRow: 2,
    par: 10,
    vehicles: [
      { id: "hero", type: "hero", x: 1, y: 2, ...h(2) },
      { id: "v1", type: "taxi", x: 2, y: 0, ...v(2) },
      { id: "v2", type: "taxi", x: 3, y: 0, ...v(2) },
      { id: "h3", type: "taxi", x: 4, y: 0, ...h(2) },
      { id: "h4", type: "taxi", x: 0, y: 1, ...h(2) },
      { id: "h5", type: "taxi", x: 4, y: 1, ...h(2) },
      { id: "v6", type: "taxi", x: 4, y: 2, ...v(2) },
      { id: "v7", type: "taxi", x: 1, y: 3, ...v(2) },
      { id: "h8", type: "taxi", x: 2, y: 3, ...h(2) },
      { id: "v9", type: "taxi", x: 4, y: 4, ...v(2) },
      { id: "h10", type: "taxi", x: 0, y: 5, ...h(2) }
    ]
  },
  {
    id: 4,
    name: "Bus Lane",
    subtitle: "Watch for the buses",
    difficulty: "easy",
    exitRow: 2,
    par: 9,
    vehicles: [
      { id: "hero", type: "hero", x: 1, y: 2, ...h(2) },
      { id: "b1", type: "bus", x: 4, y: 0, ...v(3) },
      { id: "b2", type: "bus", x: 5, y: 0, ...v(3) },
      { id: "v3", type: "taxi", x: 3, y: 1, ...v(2) },
      { id: "h4", type: "taxi", x: 0, y: 3, ...h(2) },
      { id: "v5", type: "taxi", x: 3, y: 3, ...v(2) },
      { id: "v6", type: "taxi", x: 1, y: 4, ...v(2) },
      { id: "h7", type: "taxi", x: 4, y: 4, ...h(2) },
      { id: "h8", type: "taxi", x: 2, y: 5, ...h(2) }
    ]
  },

  // MEDIUM PACK - Levels 5-7
  {
    id: 5,
    name: "Taxi Jam",
    subtitle: "Getting trickier",
    difficulty: "medium",
    exitRow: 2,
    par: 15,
    vehicles: [
      { id: "hero", type: "hero", x: 1, y: 2, ...h(2) },
      { id: "h1", type: "taxi", x: 0, y: 0, ...h(2) },
      { id: "v2", type: "taxi", x: 2, y: 0, ...v(2) },
      { id: "b3", type: "bus", x: 3, y: 0, ...v(3) },
      { id: "h4", type: "taxi", x: 4, y: 0, ...h(2) },
      { id: "h5", type: "taxi", x: 0, y: 1, ...h(2) },
      { id: "h6", type: "taxi", x: 4, y: 1, ...h(2) },
      { id: "v7", type: "taxi", x: 4, y: 2, ...v(2) },
      { id: "v8", type: "taxi", x: 0, y: 3, ...v(2) },
      { id: "h9", type: "taxi", x: 1, y: 3, ...h(2) },
      { id: "v10", type: "taxi", x: 4, y: 4, ...v(2) },
      { id: "h11", type: "taxi", x: 0, y: 5, ...h(2) }
    ]
  },
  {
    id: 6,
    name: "Gridlock",
    subtitle: "Every space counts",
    difficulty: "medium",
    exitRow: 2,
    par: 18,
    vehicles: [
      { id: "hero", type: "hero", x: 3, y: 2, ...h(2) },
      { id: "v1", type: "taxi", x: 2, y: 0, ...v(2) },
      { id: "v2", type: "taxi", x: 3, y: 0, ...v(2) },
      { id: "h3", type: "taxi", x: 4, y: 0, ...h(2) },
      { id: "h4", type: "taxi", x: 0, y: 1, ...h(2) },
      { id: "v5", type: "taxi", x: 5, y: 1, ...v(2) },
      { id: "b6", type: "bus", x: 0, y: 2, ...v(3) },
      { id: "v7", type: "taxi", x: 2, y: 2, ...v(2) },
      { id: "b8", type: "bus", x: 5, y: 3, ...v(3) },
      { id: "h9", type: "taxi", x: 2, y: 4, ...h(2) },
      { id: "h10", type: "taxi", x: 0, y: 5, ...h(2) },
      { id: "h11", type: "taxi", x: 2, y: 5, ...h(2) }
    ]
  },
  {
    id: 7,
    name: "Rush Hour",
    subtitle: "Peak traffic time",
    difficulty: "medium",
    exitRow: 2,
    par: 16,
    vehicles: [
      { id: "hero", type: "hero", x: 0, y: 2, ...h(2) },
      { id: "v1", type: "taxi", x: 0, y: 0, ...v(2) },
      { id: "h2", type: "taxi", x: 1, y: 0, ...h(2) },
      { id: "h3", type: "taxi", x: 3, y: 0, ...h(2) },
      { id: "h4", type: "taxi", x: 1, y: 1, ...h(2) },
      { id: "h5", type: "taxi", x: 3, y: 1, ...h(2) },
      { id: "v6", type: "taxi", x: 2, y: 2, ...v(2) },
      { id: "v7", type: "taxi", x: 3, y: 2, ...v(2) },
      { id: "v8", type: "taxi", x: 4, y: 2, ...v(2) },
      { id: "h9", type: "taxi", x: 0, y: 3, ...h(2) },
      { id: "v10", type: "taxi", x: 1, y: 4, ...v(2) },
      { id: "h11", type: "taxi", x: 2, y: 4, ...h(2) },
      { id: "h12", type: "taxi", x: 2, y: 5, ...h(2) }
    ]
  },

  // HARD PACK - Levels 8-11
  {
    id: 8,
    name: "Johannesburg CBD",
    subtitle: "Welcome to the big city",
    difficulty: "hard",
    exitRow: 2,
    par: 20,
    vehicles: [
      { id: "hero", type: "hero", x: 0, y: 2, ...h(2) },
      { id: "v1", type: "taxi", x: 1, y: 0, ...v(2) },
      { id: "h2", type: "taxi", x: 2, y: 0, ...h(2) },
      { id: "v3", type: "taxi", x: 4, y: 0, ...v(2) },
      { id: "v4", type: "taxi", x: 2, y: 1, ...v(2) },
      { id: "v5", type: "taxi", x: 4, y: 2, ...v(2) },
      { id: "v6", type: "taxi", x: 0, y: 3, ...v(2) },
      { id: "h7", type: "taxi", x: 1, y: 3, ...h(2) },
      { id: "v8", type: "taxi", x: 3, y: 4, ...v(2) },
      { id: "h9", type: "taxi", x: 4, y: 4, ...h(2) },
      { id: "h10", type: "taxi", x: 0, y: 5, ...h(2) },
      { id: "h11", type: "taxi", x: 4, y: 5, ...h(2) }
    ]
  },
  {
    id: 9,
    name: "Cape Town Traffic",
    subtitle: "N2 nightmare",
    difficulty: "hard",
    exitRow: 2,
    par: 22,
    vehicles: [
      { id: "hero", type: "hero", x: 2, y: 2, ...h(2) },
      { id: "b1", type: "bus", x: 1, y: 0, ...v(3) },
      { id: "h2", type: "taxi", x: 2, y: 0, ...h(2) },
      { id: "h3", type: "taxi", x: 4, y: 0, ...h(2) },
      { id: "b4", type: "bus", x: 4, y: 1, ...v(3) },
      { id: "v5", type: "taxi", x: 5, y: 2, ...v(2) },
      { id: "h6", type: "taxi", x: 0, y: 3, ...h(2) },
      { id: "v7", type: "taxi", x: 3, y: 3, ...v(2) },
      { id: "v8", type: "taxi", x: 2, y: 4, ...v(2) },
      { id: "h9", type: "taxi", x: 4, y: 4, ...h(2) },
      { id: "h10", type: "taxi", x: 0, y: 5, ...h(2) }
    ]
  },
  {
    id: 10,
    name: "Pretoria Madness",
    subtitle: "Government rush hour",
    difficulty: "hard",
    exitRow: 2,
    par: 24,
    vehicles: [
      { id: "hero", type: "hero", x: 0, y: 2, ...h(2) },
      { id: "h1", type: "taxi", x: 0, y: 0, ...h(2) },
      { id: "h2", type: "taxi", x: 3, y: 0, ...h(2) },
      { id: "v3", type: "taxi", x: 2, y: 1, ...v(2) },
      { id: "b4", type: "bus", x: 3, y: 1, ...h(3) },
      { id: "v5", type: "taxi", x: 4, y: 2, ...v(2) },
      { id: "v6", type: "taxi", x: 5, y: 2, ...v(2) },
      { id: "v7", type: "taxi", x: 0, y: 3, ...v(2) },
      { id: "h8", type: "taxi", x: 1, y: 3, ...h(2) },
      { id: "v9", type: "taxi", x: 3, y: 3, ...v(2) },
      { id: "h10", type: "taxi", x: 1, y: 4, ...h(2) },
      { id: "v11", type: "taxi", x: 4, y: 4, ...v(2) },
      { id: "v12", type: "taxi", x: 5, y: 4, ...v(2) }
    ]
  },
  {
    id: 11,
    name: "Durban Chaos",
    subtitle: "Beach traffic at its worst",
    difficulty: "hard",
    exitRow: 2,
    par: 26,
    vehicles: [
      { id: "hero", type: "hero", x: 0, y: 2, ...h(2) },
      { id: "v1", type: "taxi", x: 0, y: 0, ...v(2) },
      { id: "v2", type: "taxi", x: 1, y: 0, ...v(2) },
      { id: "h3", type: "taxi", x: 2, y: 0, ...h(2) },
      { id: "v4", type: "taxi", x: 5, y: 0, ...v(2) },
      { id: "v5", type: "taxi", x: 2, y: 1, ...v(2) },
      { id: "b6", type: "bus", x: 3, y: 2, ...v(3) },
      { id: "v7", type: "taxi", x: 4, y: 2, ...v(2) },
      { id: "b8", type: "bus", x: 0, y: 3, ...h(3) },
      { id: "h9", type: "taxi", x: 0, y: 4, ...h(2) },
      { id: "h10", type: "taxi", x: 4, y: 4, ...h(2) },
      { id: "h11", type: "taxi", x: 2, y: 5, ...h(2) },
      { id: "h12", type: "taxi", x: 4, y: 5, ...h(2) }
    ]
  }
];
