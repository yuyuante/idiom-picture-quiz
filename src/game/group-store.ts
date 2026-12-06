import { CONFIG } from './config';
import { GROUP_SIZE, TIERS } from './groups';
import type { Group, GroupEntry } from './groups';
import type { StoragePort, StorageProvider } from './progress';
import type { Idiom, Progress } from './types';

export interface GroupState { entries: GroupEntry[]; review: boolean; done: string[] }

const browserStorage: StorageProvider = () => globalThis.localStorage;
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

export const newGroupState = (group: Group): GroupState => ({ entries: group.entries, review: group.review, done: [] });

/** 已答對的題目：一般組看總進度，複習組看組內自己的紀錄。 */
export function doneIds(group: GroupState, progress: Progress): string[] {
  const ids = group.entries.map(entry => entry.id);
  return group.review ? ids.filter(id => group.done.includes(id)) : ids.filter(id => progress.solved.includes(id));
}
export const isComplete = (group: GroupState, progress: Progress) => doneIds(group, progress).length === group.entries.length;

/** 讀取目前這一組。資料不合格、題目已不在題庫、或整組已完成時回傳 null，由呼叫端重抽。 */
export function loadGroup(catalog: readonly Idiom[], progress: Progress, storage: StorageProvider = browserStorage): GroupState | null {
  try {
    const raw = storage().getItem(CONFIG.groupStorageKey);
    if (raw === null) return null;
    const value: unknown = JSON.parse(raw);
    if (!isObject(value) || value.version !== 1 || !Array.isArray(value.entries) || !Array.isArray(value.done) || typeof value.review !== 'boolean') return null;
    const wellFormed = (entry: unknown): entry is GroupEntry => isObject(entry) && typeof entry.id === 'string' && TIERS.includes(entry.tier as never);
    if (!value.entries.every(wellFormed) || !value.done.every(id => typeof id === 'string')) return null;
    // 格式正確但題目已不在題庫的項目直接丟掉，其餘照舊。
    const entries = (value.entries as GroupEntry[]).filter(entry => catalog.some(item => item.id === entry.id));
    if (entries.length === 0 || entries.length > GROUP_SIZE || new Set(entries.map(entry => entry.id)).size !== entries.length) return null;
    const state: GroupState = { entries, review: value.review, done: value.done as string[] };
    return isComplete(state, progress) ? null : state;
  } catch { return null; }
}

export function saveGroup(group: GroupState, storage: StorageProvider = browserStorage): boolean {
  try {
    (storage() as StoragePort).setItem(CONFIG.groupStorageKey, JSON.stringify({ version: 1, ...group }));
    return true;
  } catch { return false; }
}
