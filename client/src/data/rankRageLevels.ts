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
  difficulty: 'easy' | 'medium' | 'hard';
  vehicles: Vehicle[];
  exitRow: number;
}

export const rankRageLevels: RankRageLevel[] = [
  {
    id: 1,
    name: "Sunday Morning",
    subtitle: "Just two taxis blocking you",
    difficulty: "easy",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 2, width: 2, height: 1, orientation: 'horizontal' },
      { id: 'taxi1', type: 'taxi', x: 3, y: 1, width: 1, height: 2, orientation: 'vertical' },
      { id: 'taxi2', type: 'taxi', x: 4, y: 2, width: 1, height: 2, orientation: 'vertical' },
    ]
  },
  {
    id: 2,
    name: "School Run",
    subtitle: "Taxis and a big bus",
    difficulty: "medium",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 2, width: 2, height: 1, orientation: 'horizontal' },
      { id: 'taxi1', type: 'taxi', x: 2, y: 0, width: 1, height: 2, orientation: 'vertical' },
      { id: 'taxi2', type: 'taxi', x: 3, y: 2, width: 1, height: 2, orientation: 'vertical' },
      { id: 'taxi3', type: 'taxi', x: 5, y: 0, width: 1, height: 2, orientation: 'vertical' },
      { id: 'bus1', type: 'bus', x: 0, y: 4, width: 3, height: 1, orientation: 'horizontal' },
      { id: 'taxi4', type: 'taxi', x: 4, y: 3, width: 2, height: 1, orientation: 'horizontal' },
    ]
  },
  {
    id: 3,
    name: "Pay Day",
    subtitle: "The grid is packed!",
    difficulty: "hard",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 1, y: 2, width: 2, height: 1, orientation: 'horizontal' },
      { id: 'taxi1', type: 'taxi', x: 0, y: 0, width: 1, height: 2, orientation: 'vertical' },
      { id: 'taxi2', type: 'taxi', x: 1, y: 0, width: 2, height: 1, orientation: 'horizontal' },
      { id: 'bus1', type: 'bus', x: 3, y: 0, width: 1, height: 3, orientation: 'vertical' },
      { id: 'taxi3', type: 'taxi', x: 4, y: 1, width: 1, height: 2, orientation: 'vertical' },
      { id: 'taxi4', type: 'taxi', x: 5, y: 0, width: 1, height: 2, orientation: 'vertical' },
      { id: 'taxi5', type: 'taxi', x: 0, y: 3, width: 2, height: 1, orientation: 'horizontal' },
      { id: 'bus2', type: 'bus', x: 0, y: 4, width: 3, height: 1, orientation: 'horizontal' },
      { id: 'taxi6', type: 'taxi', x: 4, y: 3, width: 1, height: 2, orientation: 'vertical' },
      { id: 'taxi7', type: 'taxi', x: 5, y: 3, width: 1, height: 2, orientation: 'vertical' },
      { id: 'bus3', type: 'bus', x: 1, y: 5, width: 3, height: 1, orientation: 'horizontal' },
    ]
  },
  {
    id: 4,
    name: "Rush Hour",
    subtitle: "Peak traffic chaos",
    difficulty: "hard",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 2, width: 2, height: 1, orientation: 'horizontal' },
      { id: 'bus1', type: 'bus', x: 0, y: 0, width: 1, height: 3, orientation: 'vertical' },
      { id: 'taxi1', type: 'taxi', x: 1, y: 0, width: 2, height: 1, orientation: 'horizontal' },
      { id: 'taxi2', type: 'taxi', x: 3, y: 0, width: 1, height: 2, orientation: 'vertical' },
      { id: 'taxi3', type: 'taxi', x: 4, y: 0, width: 2, height: 1, orientation: 'horizontal' },
      { id: 'taxi4', type: 'taxi', x: 2, y: 1, width: 1, height: 2, orientation: 'vertical' },
      { id: 'bus2', type: 'bus', x: 4, y: 1, width: 1, height: 3, orientation: 'vertical' },
      { id: 'taxi5', type: 'taxi', x: 5, y: 2, width: 1, height: 2, orientation: 'vertical' },
      { id: 'taxi6', type: 'taxi', x: 0, y: 4, width: 2, height: 1, orientation: 'horizontal' },
      { id: 'bus3', type: 'bus', x: 2, y: 4, width: 1, height: 2, orientation: 'vertical' },
      { id: 'taxi7', type: 'taxi', x: 3, y: 3, width: 1, height: 2, orientation: 'vertical' },
      { id: 'taxi8', type: 'taxi', x: 4, y: 5, width: 2, height: 1, orientation: 'horizontal' },
    ]
  },
  {
    id: 5,
    name: "Taxi Rank Nightmare",
    subtitle: "Can you escape?",
    difficulty: "hard",
    exitRow: 2,
    vehicles: [
      { id: 'hero', type: 'hero', x: 0, y: 2, width: 2, height: 1, orientation: 'horizontal' },
      { id: 'taxi1', type: 'taxi', x: 0, y: 0, width: 2, height: 1, orientation: 'horizontal' },
      { id: 'bus1', type: 'bus', x: 2, y: 0, width: 1, height: 3, orientation: 'vertical' },
      { id: 'taxi2', type: 'taxi', x: 3, y: 0, width: 1, height: 2, orientation: 'vertical' },
      { id: 'taxi3', type: 'taxi', x: 4, y: 0, width: 2, height: 1, orientation: 'horizontal' },
      { id: 'taxi4', type: 'taxi', x: 5, y: 1, width: 1, height: 2, orientation: 'vertical' },
      { id: 'taxi5', type: 'taxi', x: 0, y: 1, width: 1, height: 2, orientation: 'vertical' },
      { id: 'taxi6', type: 'taxi', x: 3, y: 2, width: 1, height: 2, orientation: 'vertical' },
      { id: 'taxi7', type: 'taxi', x: 4, y: 3, width: 1, height: 2, orientation: 'vertical' },
      { id: 'bus2', type: 'bus', x: 0, y: 4, width: 3, height: 1, orientation: 'horizontal' },
      { id: 'taxi8', type: 'taxi', x: 1, y: 3, width: 2, height: 1, orientation: 'horizontal' },
      { id: 'bus3', type: 'bus', x: 0, y: 5, width: 1, height: 1, orientation: 'horizontal' },
      { id: 'taxi9', type: 'taxi', x: 5, y: 4, width: 1, height: 2, orientation: 'vertical' },
    ]
  }
];
