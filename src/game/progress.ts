import { CONFIG } from './config';
import { buildTiles, removalIndices } from './tiles';
import type { Idiom, Progress } from './types';

export const initialProgress = (): Progress => ({ version: 1, unlockedLevel: 1, solved: [], coins: 0, hints: {} });
const object = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
  && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
const unique = (values: unknown[]) => new Set(values).size === values.length;

export function validateProgress(value: unknown, catalog: readonly Idiom[]): Progress | null {
  try {
    if (!object(value) || value.version !== 1 || !Array.isArray(value.solved) || !object(value.hints)
      || !Number.isInteger(value.unlockedLevel) || Number(value.unlockedLevel) < 1 || Number(value.unlockedLevel) > CONFIG.levelCount
      || !Number.isSafeInteger(value.coins) || Number(value.coins) < 0) return null;
    const validId = (id: unknown): id is string => typeof id === 'string' && catalog.some(item => item.id === id);
    if (!value.solved.every(validId) || !unique(value.solved)) return null;
    for (const [id, hint] of Object.entries(value.hints)) {
      if (!validId(id) || !object(hint) || !Array.isArray(hint.revealed) || !Array.isArray(hint.removedTiles)) return null;
      if (!unique(hint.revealed) || !hint.revealed.every(index => Number.isInteger(index) && index >= 0 && index < CONFIG.answerLength)) return null;
      if (hint.removedTiles.length) {
        // 題庫增加時各題字庫會改變，舊存檔的移除位置不能照舊值比對；已使用過移除提示者，改依目前字庫重算。
        if (hint.removedTiles.length !== CONFIG.removeCount || !hint.removedTiles.every(index => Number.isInteger(index) && index >= 0 && index < CONFIG.tileCount) || !unique(hint.removedTiles)) return null;
        hint.removedTiles = removalIndices(id, buildTiles(catalog.find(item => item.id === id)!, catalog));
      }
    }
    const progress = structuredClone(value) as unknown as Progress;
    progress.unlockedLevel = Math.min(CONFIG.levelCount, Math.max(progress.unlockedLevel, ...progress.solved.map(id => catalog.find(item => item.id === id)!.level + 1)));
    return progress;
  } catch { return null; }
}

export interface StoragePort { getItem(key: string): string | null; setItem(key: string, value: string): void }
export type StorageProvider = () => StoragePort;
const browserStorage: StorageProvider = () => globalThis.localStorage;

export function loadProgressDetailed(catalog: readonly Idiom[], storage: StorageProvider = browserStorage): { progress: Progress; failed: boolean; failure?: 'invalid' | 'storage' } {
  let raw: string | null;
  try {
    raw = storage().getItem(CONFIG.storageKey);
  } catch { return { progress: initialProgress(), failed: true, failure: 'storage' }; }
  try {
    if (raw === null) return { progress: initialProgress(), failed: false };
    const progress = validateProgress(JSON.parse(raw), catalog);
    return progress ? { progress, failed: false } : { progress: initialProgress(), failed: true, failure: 'invalid' };
  } catch { return { progress: initialProgress(), failed: true, failure: 'invalid' }; }
}

// 保留原有讀取介面，畫面另用詳細結果區分錯誤原因。
export function loadProgress(catalog: readonly Idiom[], storage: StorageProvider = browserStorage): { progress: Progress; failed: boolean } {
  const { progress, failed } = loadProgressDetailed(catalog, storage);
  return { progress, failed };
}

export function saveProgress(progress: Progress, storage: StorageProvider = browserStorage): boolean {
  try { storage().setItem(CONFIG.storageKey, JSON.stringify(progress)); return true; }
  catch { return false; }
}
