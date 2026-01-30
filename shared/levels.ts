export type StageType = 'count' | 'points' | 'distance';
export type ObstacleType = 'walls' | 'spaza' | 'tablemountain' | 'penguin' | 'boulders' | 'waterfront' | 'knysna' | 'tsitsikamma' | 'stormsriver' | 'karoo' | 'drakensberg' | 'goldengate';

export interface GameStage {
  id: string;
  displayName: string;
  level: number;
  sceneIndex: number;
  type: StageType;
  threshold: number;
  bgAsset: string | null;
  bgColor: string;
  obstacleType: ObstacleType;
  pointsPerObstacle: number;
  welcomeTitle?: string;
  welcomeInstructions?: string;
}

export const GAME_STAGES: GameStage[] = [
  // Level 1: Tutorial (2 scenes - Practice and Walls)
  {
    id: 'l1-practice',
    displayName: 'Practice',
    level: 1,
    sceneIndex: 0,
    type: 'count',
    threshold: 8,
    bgAsset: null,
    bgColor: '#7EC8E3',
    obstacleType: 'walls',
    pointsPerObstacle: 1,
    welcomeTitle: 'Welcome to Flappy Hadeda!',
    welcomeInstructions: 'Tap or press Space to flap! Avoid the walls!',
  },
  {
    id: 'l1-walls',
    displayName: 'Walls',
    level: 1,
    sceneIndex: 1,
    type: 'count',
    threshold: 8,
    bgAsset: null,
    bgColor: '#87CEEB',
    obstacleType: 'walls',
    pointsPerObstacle: 1,
    welcomeTitle: 'Getting Harder!',
    welcomeInstructions: 'More walls incoming! Keep flapping!',
  },

  // Level 2: Cape Town (4 scenes, 30 points each = 120 points)
  {
    id: 'l2-waterfront',
    displayName: 'Waterfront',
    level: 2,
    sceneIndex: 0,
    type: 'points',
    threshold: 15,  // Max 3 passes (3 x 5 points = 15)
    bgAsset: '/images/backgrounds/bg-waterfront.png',
    bgColor: '#0055A4',
    obstacleType: 'waterfront',
    pointsPerObstacle: 5,
    welcomeTitle: 'Welcome to Cape Town!!! Level 2!',
    welcomeInstructions: 'V&A Waterfront! Eat the donuts! Avoid the shopping bags!',
  },
  {
    id: 'l2-tablemountain',
    displayName: 'Table Mountain',
    level: 2,
    sceneIndex: 1,
    type: 'points',
    threshold: 5,  // Clear once to advance
    bgAsset: null,  // Blue sky only, no background image
    bgColor: '#5BA3C6',
    obstacleType: 'tablemountain',
    pointsPerObstacle: 5,
    welcomeTitle: 'Table Mountain!',
    welcomeInstructions: 'Fly over the iconic flat-topped mountain!',
  },
  {
    id: 'l2-township',
    displayName: 'Township',
    level: 2,
    sceneIndex: 2,
    type: 'points',
    threshold: 8,  // Max 8 passes (2x longer)
    bgAsset: '/images/backgrounds/bg-township.jpg',
    bgColor: '#F4A460',
    obstacleType: 'spaza',
    pointsPerObstacle: 1,
    welcomeTitle: 'Township Time!',
    welcomeInstructions: 'Navigate through the spaza shops! Watch your height!',
  },
  {
    id: 'l2-boulders',
    displayName: 'Boulders Beach',
    level: 2,
    sceneIndex: 3,
    type: 'distance',
    threshold: 3000,  // 3000 pixels crossed to reach level 3
    bgAsset: '/images/backgrounds/bg-bouldersbeach.jpg',
    bgColor: '#4A90A4',
    obstacleType: 'boulders',  // Changed to boulders type
    pointsPerObstacle: 1,
    welcomeTitle: 'Boulders Beach!',
    welcomeInstructions: 'Catch the fish! Avoid the boulders and penguins!',
  },

  // Level 3: Garden Route
  {
    id: 'l3-knysna',
    displayName: 'Knysna',
    level: 3,
    sceneIndex: 0,
    type: 'distance',
    threshold: 5760,  // 60% longer (was 3600)
    bgAsset: '/images/backgrounds/bg-knysna.png',
    bgColor: '#1E6B8A',
    obstacleType: 'knysna',
    pointsPerObstacle: 1,
    welcomeTitle: 'Welcome to the Coast! Level 3!',
    welcomeInstructions: 'Knysna Lagoon! Catch the fish! Avoid the sailboats and rainclouds!',
  },
  {
    id: 'l3-tsitsikamma',
    displayName: 'Tsitsikamma',
    level: 3,
    sceneIndex: 1,
    type: 'distance',
    threshold: 4800,
    bgAsset: '/images/backgrounds/bg-tsitsikamma.png',
    bgColor: '#2E8B57',
    obstacleType: 'tsitsikamma',
    pointsPerObstacle: 1,
    welcomeTitle: 'Tsitsikamma Forest!',
    welcomeInstructions: 'Ancient forests ahead! Dodge the trees and cheeky vervet monkeys!',
  },
  {
    id: 'l3-stormsriver',
    displayName: 'Storms River',
    level: 3,
    sceneIndex: 2,
    type: 'count',
    threshold: 24,
    bgAsset: '/images/backgrounds/bg-stormsriver.png',
    bgColor: '#1E7B6A',
    obstacleType: 'stormsriver',
    pointsPerObstacle: 1,
    welcomeTitle: 'Storms River Mouth!',
    welcomeInstructions: 'Navigate the rocky cliffs! Catch the butterflies for points!',
  },

  // Level 4: Overland
  {
    id: 'l4-karoo',
    displayName: 'Karoo',
    level: 4,
    sceneIndex: 0,
    type: 'distance',
    threshold: 5000,
    bgAsset: '/images/backgrounds/bg-karoo.png',
    bgColor: '#E8A87C',
    obstacleType: 'karoo',
    pointsPerObstacle: 1,
    welcomeTitle: 'Welcome to the Overland! Level 4!',
    welcomeInstructions: 'The Karoo! Avoid the windmills and ostriches! Watch out for flying eggs!',
  },
  {
    id: 'l4-drakensberg',
    displayName: 'Drakensberg',
    level: 4,
    sceneIndex: 1,
    type: 'distance',
    threshold: 6000,
    bgAsset: '/games/flappy-hadeda/drakensberg-bg.png',
    bgColor: '#4A6B3C',
    obstacleType: 'drakensberg',
    pointsPerObstacle: 1,
    welcomeTitle: 'The Dragon Mountains!',
    welcomeInstructions: 'Dodge the rocks! Avoid the eagles and klipspringers!',
  },
  {
    id: 'l4-goldengate',
    displayName: 'Golden Gate',
    level: 4,
    sceneIndex: 2,
    type: 'distance',
    threshold: 5000,
    bgAsset: '/games/flappy-hadeda/orangecliffs-bg.jpg',
    bgColor: '#C87A4A',
    obstacleType: 'goldengate',
    pointsPerObstacle: 1,
    welcomeTitle: 'Golden Gate Highlands!',
    welcomeInstructions: 'Dodge the red rocks! Catch the giant lizards for 10 points!',
  },

  // Golden Gate is the FINAL stage - you win the game after completing it!
];

export function getLevelStages(level: number): GameStage[] {
  return GAME_STAGES.filter(s => s.level === level);
}

export function getStageById(id: string): GameStage | undefined {
  return GAME_STAGES.find(s => s.id === id);
}

export function getFirstStageOfLevel(level: number): GameStage | undefined {
  return GAME_STAGES.find(s => s.level === level && s.sceneIndex === 0);
}

export function getNextStage(currentId: string): GameStage | undefined {
  const currentIndex = GAME_STAGES.findIndex(s => s.id === currentId);
  if (currentIndex === -1 || currentIndex === GAME_STAGES.length - 1) return undefined;
  return GAME_STAGES[currentIndex + 1];
}

export function getTotalLevels(): number {
  return Math.max(...GAME_STAGES.map(s => s.level));
}

export function getLevelDisplayName(level: number): string {
  const levelNames: Record<number, string> = {
    1: 'Tutorial',
    2: 'Cape Town',
    3: 'Coast',
    4: 'Overland',
    5: 'Drakensberg',
    6: 'Soweto',
    7: 'Kruger',
  };
  return levelNames[level] || `Level ${level}`;
}
