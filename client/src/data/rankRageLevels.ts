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

// PUZZLES CLEARED - AWAITING NEW PUZZLE DATA
export const rankRageLevels: RankRageLevel[] = [];
