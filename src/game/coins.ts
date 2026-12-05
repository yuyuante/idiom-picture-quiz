import { CONFIG } from './config';
import type { Idiom, Progress } from './types';

export function canAfford(coins: number, cost: number): boolean {
  return Number.isSafeInteger(coins) && Number.isSafeInteger(cost) && cost >= 0 && coins >= cost;
}

export function rewardSolve(progress: Progress, idiom: Pick<Idiom, 'id' | 'level'>): Progress {
  const id = idiom.id;
  if (progress.solved.includes(id)) return progress;
  return {
    ...progress,
    solved: [...progress.solved, id],
    coins: progress.coins + CONFIG.solveReward,
    unlockedLevel: Math.min(CONFIG.levelCount, Math.max(progress.unlockedLevel, idiom.level + 1)),
  };
}
