export type StageType = 'count' | 'points';
export type ObstacleType = 'walls' | 'spaza' | 'tablemountain' | 'penguin' | 'boulders' | 'waterfront';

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
  },
  {
    id: 'l2-tablemountain',
    displayName: 'Table Mountain',
    level: 2,
    sceneIndex: 1,
    type: 'points',
    threshold: 5,  // Clear once to advance
    bgAsset: '/images/backgrounds/bg-tablemountain.jpg',
    bgColor: '#5BA3C6',
    obstacleType: 'tablemountain',
    pointsPerObstacle: 5,
  },
  {
    id: 'l2-township',
    displayName: 'Township',
    level: 2,
    sceneIndex: 2,
    type: 'points',
    threshold: 8,  // 75% shorter (was 30)
    bgAsset: '/images/backgrounds/bg-township.jpg',
    bgColor: '#F4A460',
    obstacleType: 'spaza',
    pointsPerObstacle: 1,
  },
  {
    id: 'l2-boulders',
    displayName: 'Boulders Beach',
    level: 2,
    sceneIndex: 3,
    type: 'points',
    threshold: 30,
    bgAsset: null,  // Removed backdrop
    bgColor: '#4A90A4',
    obstacleType: 'boulders',  // Changed to boulders type
    pointsPerObstacle: 1,
  },

  // Level 3: Garden Route (placeholder scenes)
  {
    id: 'l3-knysna',
    displayName: 'Knysna',
    level: 3,
    sceneIndex: 0,
    type: 'points',
    threshold: 35,
    bgAsset: null,
    bgColor: '#228B22',
    obstacleType: 'walls',
    pointsPerObstacle: 1,
  },
  {
    id: 'l3-tsitsikamma',
    displayName: 'Tsitsikamma',
    level: 3,
    sceneIndex: 1,
    type: 'points',
    threshold: 35,
    bgAsset: null,
    bgColor: '#2E8B57',
    obstacleType: 'walls',
    pointsPerObstacle: 1,
  },
  {
    id: 'l3-stormsriver',
    displayName: 'Storms River',
    level: 3,
    sceneIndex: 2,
    type: 'points',
    threshold: 35,
    bgAsset: null,
    bgColor: '#3CB371',
    obstacleType: 'boulders',
    pointsPerObstacle: 1,
  },

  // Level 4: Wild Coast
  {
    id: 'l4-coffebay',
    displayName: 'Coffee Bay',
    level: 4,
    sceneIndex: 0,
    type: 'points',
    threshold: 40,
    bgAsset: null,
    bgColor: '#20B2AA',
    obstacleType: 'walls',
    pointsPerObstacle: 1,
  },
  {
    id: 'l4-holeinwall',
    displayName: 'Hole in the Wall',
    level: 4,
    sceneIndex: 1,
    type: 'points',
    threshold: 40,
    bgAsset: null,
    bgColor: '#008B8B',
    obstacleType: 'boulders',
    pointsPerObstacle: 1,
  },

  // Level 5: Drakensberg
  {
    id: 'l5-drakensberg',
    displayName: 'Drakensberg',
    level: 5,
    sceneIndex: 0,
    type: 'points',
    threshold: 45,
    bgAsset: '/images/backgrounds/bg-drakensberg.jpg',
    bgColor: '#4682B4',
    obstacleType: 'walls',
    pointsPerObstacle: 1,
  },
  {
    id: 'l5-sanipass',
    displayName: 'Sani Pass',
    level: 5,
    sceneIndex: 1,
    type: 'points',
    threshold: 45,
    bgAsset: null,
    bgColor: '#5F9EA0',
    obstacleType: 'boulders',
    pointsPerObstacle: 1,
  },

  // Level 6: Soweto
  {
    id: 'l6-soweto',
    displayName: 'Soweto',
    level: 6,
    sceneIndex: 0,
    type: 'points',
    threshold: 50,
    bgAsset: '/images/backgrounds/bg-soweto.jpg',
    bgColor: '#CD853F',
    obstacleType: 'spaza',
    pointsPerObstacle: 1,
  },
  {
    id: 'l6-orlando',
    displayName: 'Orlando Towers',
    level: 6,
    sceneIndex: 1,
    type: 'points',
    threshold: 50,
    bgAsset: null,
    bgColor: '#DAA520',
    obstacleType: 'walls',
    pointsPerObstacle: 1,
  },

  // Level 7: Kruger
  {
    id: 'l7-kruger',
    displayName: 'Kruger Park',
    level: 7,
    sceneIndex: 0,
    type: 'points',
    threshold: 55,
    bgAsset: '/images/backgrounds/bg-safari.jpg',
    bgColor: '#8B4513',
    obstacleType: 'walls',
    pointsPerObstacle: 1,
  },
  {
    id: 'l7-bigfive',
    displayName: 'Big Five Territory',
    level: 7,
    sceneIndex: 1,
    type: 'points',
    threshold: 55,
    bgAsset: null,
    bgColor: '#A0522D',
    obstacleType: 'boulders',
    pointsPerObstacle: 1,
  },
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
    3: 'Garden Route',
    4: 'Wild Coast',
    5: 'Drakensberg',
    6: 'Soweto',
    7: 'Kruger',
  };
  return levelNames[level] || `Level ${level}`;
}
