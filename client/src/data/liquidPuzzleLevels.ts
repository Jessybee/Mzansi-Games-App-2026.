export interface Container {
  id: string;
  capacity: number;
  current: number;
  name: string;
}

export interface LiquidLevel {
  id: string;
  name: string;
  difficulty: "Easy" | "Medium" | "Hard";
  description: string;
  story: string;
  goal: number | { count: number; amount: number };
  containers: Container[];
  infiniteSource: boolean;
  liquidColor: string;
  liquidName: string;
}

export const liquidLevels: LiquidLevel[] = [
  {
    id: "klippies_mix",
    name: "The Klippies Mix",
    difficulty: "Easy",
    description: "Measure exactly 4 units of Coke using a 5-unit and 3-unit glass.",
    story: "You are the barman at a busy wedding in the Karoo. The groom asks for a 'Perfect Mix' for his legendary brandy special. He is very superstitious: he needs exactly 4 units of Coke to mix with his Klippies. You've run out of clean measuring cups!",
    goal: 4,
    containers: [
      { id: "A", capacity: 5, current: 0, name: "Big Glass (5)" },
      { id: "B", capacity: 3, current: 0, name: "Small Glass (3)" }
    ],
    infiniteSource: true,
    liquidColor: "#8B4513",
    liquidName: "Coke"
  },
  {
    id: "watering_hole",
    name: "The Watering Hole",
    difficulty: "Medium",
    description: "Measure exactly 6 liters of water using 9L and 4L buckets.",
    story: "It's a drought in the Kruger Park. You are filling a water trough for a very fussy baby elephant who refuses to drink unless the trough has exactly 6 liters of water. Don't ask why - elephants never forget!",
    goal: 6,
    containers: [
      { id: "A", capacity: 9, current: 0, name: "Big Bucket (9L)" },
      { id: "B", capacity: 4, current: 0, name: "Small Bucket (4L)" }
    ],
    infiniteSource: true,
    liquidColor: "#4FC3F7",
    liquidName: "Water"
  },
  {
    id: "shisa_nyama",
    name: "Shisa Nyama Split",
    difficulty: "Hard",
    description: "Split the 12L marinade into two equal 6L portions.",
    story: "You are the Braai Master at a Shisa Nyama. You have mixed a massive 12-liter drum of your secret spicy marinade. Your two head chefs, Thabo and Sipho, need to take the marinade to their stations. They need to split it exactly in half (6 liters each) so nobody fights!",
    goal: { count: 2, amount: 6 },
    containers: [
      { id: "drum", capacity: 12, current: 12, name: "Drum (12L)" },
      { id: "pot8", capacity: 8, current: 0, name: "Pot (8L)" },
      { id: "pot5", capacity: 5, current: 0, name: "Pot (5L)" }
    ],
    infiniteSource: false,
    liquidColor: "#D84315",
    liquidName: "Marinade"
  }
];
