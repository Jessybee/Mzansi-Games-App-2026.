export interface Character {
  id: string;
  name: string;
  emoji: string;
  canRow: boolean;
  crossingTime?: number;
}

export interface FailCondition {
  check: (leftBank: string[], rightBank: string[], boat: string[], boatLocation: 'left' | 'right') => boolean;
  message: string;
}

export interface RiverCrossingScenario {
  id: string;
  title: string;
  subtitle: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  description: string;
  instructions: string[];
  characters: Character[];
  boatCapacity: number;
  requiresRower: boolean;
  isTimeBased: boolean;
  timeLimit?: number;
  failConditions: FailCondition[];
  victoryCondition: (leftBank: string[], rightBank: string[], boat: string[]) => boolean;
  successMessage: string;
}

export const riverCrossingScenarios: RiverCrossingScenario[] = [
  {
    id: "bushveld-trio",
    title: "The Bushveld Trio",
    subtitle: "Get everyone across safely!",
    difficulty: "Easy",
    description: "A ranger needs to transport a leopard, a boerboel dog, and some biltong across a river. The boat can only carry the ranger and one item at a time.",
    instructions: [
      "The ranger must row the boat",
      "Boat can carry the ranger + 1 item",
      "Don't leave the leopard alone with the boerboel",
      "Don't leave the boerboel alone with the biltong"
    ],
    characters: [
      { id: "ranger", name: "Ranger", emoji: "🧑‍🌾", canRow: true },
      { id: "leopard", name: "Leopard", emoji: "🐆", canRow: false },
      { id: "boerboel", name: "Boerboel", emoji: "🐕", canRow: false },
      { id: "biltong", name: "Biltong", emoji: "🥩", canRow: false },
    ],
    boatCapacity: 2,
    requiresRower: true,
    isTimeBased: false,
    failConditions: [
      {
        check: (leftBank, rightBank, boat, boatLocation) => {
          const rangerInBoat = boat.includes("ranger");
          const checkBank = (bank: string[], isBoatHere: boolean) => {
            const hasLeopard = bank.includes("leopard");
            const hasBoerboel = bank.includes("boerboel");
            const hasRanger = bank.includes("ranger");
            const rangerSupervising = hasRanger || (isBoatHere && rangerInBoat);
            return hasLeopard && hasBoerboel && !rangerSupervising;
          };
          return checkBank(leftBank, boatLocation === 'left') || checkBank(rightBank, boatLocation === 'right');
        },
        message: "Eish! The leopard attacked the boerboel! 🐆💥🐕"
      },
      {
        check: (leftBank, rightBank, boat, boatLocation) => {
          const rangerInBoat = boat.includes("ranger");
          const checkBank = (bank: string[], isBoatHere: boolean) => {
            const hasBoerboel = bank.includes("boerboel");
            const hasBiltong = bank.includes("biltong");
            const hasRanger = bank.includes("ranger");
            const rangerSupervising = hasRanger || (isBoatHere && rangerInBoat);
            return hasBoerboel && hasBiltong && !rangerSupervising;
          };
          return checkBank(leftBank, boatLocation === 'left') || checkBank(rightBank, boatLocation === 'right');
        },
        message: "Haibo! The boerboel ate all the biltong! 🐕💥🥩"
      }
    ],
    victoryCondition: (leftBank, rightBank, boat) => {
      return leftBank.length === 0 && boat.length === 0 && rightBank.length === 4;
    },
    successMessage: "Mooi so! Everyone crossed safely!"
  },
  {
    id: "sheep-vs-jackals",
    title: "Sheep vs Jackals",
    subtitle: "Balance the crossing carefully!",
    difficulty: "Medium",
    description: "Transport 3 Merino sheep and 3 black-backed jackals across the river. If jackals ever outnumber sheep on either bank, they'll attack!",
    instructions: [
      "Boat can carry up to 2 animals",
      "At least 1 animal must row the boat",
      "Jackals must never outnumber sheep on any bank",
      "This rule applies only when sheep are present"
    ],
    characters: [
      { id: "sheep1", name: "Sheep 1", emoji: "🐑", canRow: true },
      { id: "sheep2", name: "Sheep 2", emoji: "🐑", canRow: true },
      { id: "sheep3", name: "Sheep 3", emoji: "🐑", canRow: true },
      { id: "jackal1", name: "Jackal 1", emoji: "🦊", canRow: true },
      { id: "jackal2", name: "Jackal 2", emoji: "🦊", canRow: true },
      { id: "jackal3", name: "Jackal 3", emoji: "🦊", canRow: true },
    ],
    boatCapacity: 2,
    requiresRower: true,
    isTimeBased: false,
    failConditions: [
      {
        check: (leftBank, rightBank, boat, boatLocation) => {
          const checkBank = (bank: string[]) => {
            const sheepCount = bank.filter(id => id.startsWith("sheep")).length;
            const jackalCount = bank.filter(id => id.startsWith("jackal")).length;
            return sheepCount > 0 && jackalCount > sheepCount;
          };
          return checkBank(leftBank) || checkBank(rightBank);
        },
        message: "Eish! The jackals outnumbered the sheep and attacked! 🦊💥🐑"
      }
    ],
    victoryCondition: (leftBank, rightBank, boat) => {
      return leftBank.length === 0 && boat.length === 0 && rightBank.length === 6;
    },
    successMessage: "Sharp sharp! All animals crossed safely!"
  },
  {
    id: "load-shedding",
    title: "Beat the Load Shedding",
    subtitle: "Cross before Stage 6 hits!",
    difficulty: "Hard",
    description: "Help the family cross a dark suspension bridge before load shedding hits in 17 minutes! They only have one torch and the bridge holds max 2 people.",
    instructions: [
      "Bridge holds maximum 2 people at a time",
      "Must have the torch to cross (it's dark!)",
      "Group moves at the speed of the slowest person",
      "Complete the crossing in 17 minutes or less"
    ],
    characters: [
      { id: "ayanda", name: "Ayanda", emoji: "👧", canRow: true, crossingTime: 1 },
      { id: "dad", name: "Dad", emoji: "👨", canRow: true, crossingTime: 2 },
      { id: "mom", name: "Mom", emoji: "👩", canRow: true, crossingTime: 5 },
      { id: "gogo", name: "Gogo", emoji: "👵", canRow: true, crossingTime: 10 },
    ],
    boatCapacity: 2,
    requiresRower: true,
    isTimeBased: true,
    timeLimit: 17,
    failConditions: [],
    victoryCondition: (leftBank, rightBank, boat) => {
      return leftBank.length === 0 && boat.length === 0 && rightBank.length === 4;
    },
    successMessage: "Lekker! The family made it before load shedding!"
  }
];

export const getScenarioById = (id: string): RiverCrossingScenario | undefined => {
  return riverCrossingScenarios.find(s => s.id === id);
};
