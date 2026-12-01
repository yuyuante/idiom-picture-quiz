import { CONFIG } from './config';
import type { Progress } from './types';

export function canAfford(coins: number, cost: number): boolean {
  return Number.isSafeInteger(coins) && Number.isSafeInteger(cost) && cost >= 0 && coins >= cost;
}

export function rewardSolve(progress: Progress, id: string): Progress {
  if (progress.solved.includes(id)) return progress;
  return {
    ...progress,
    solved: [...progress.solved, id],
    coins: progress.coins + CONFIG.solveReward,
    unlockedLevel: Math.min(CONFIG.levelCount, Math.max(progress.unlockedLevel, Number(id) + 1)),
  };
}
