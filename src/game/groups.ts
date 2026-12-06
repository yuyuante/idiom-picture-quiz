import { createRng } from './rng';
import type { Idiom } from './types';

export type Tier = 'easy' | 'mid' | 'hard';
export const TIERS: readonly Tier[] = ['easy', 'mid', 'hard'];
export const TIER_LABEL: Readonly<Record<Tier, string>> = { easy: '易', mid: '中', hard: '難' };
export const GROUP_SIZE = 10;
/** 每組 10 題：易 4、中 3、難 3；各層占可用題庫的 40%、30%、30%。 */
export const GROUP_SHAPE: Readonly<Record<Tier, number>> = { easy: 4, mid: 3, hard: 3 };

type Scored = Pick<Idiom, 'id' | 'difficulty'>;
export interface GroupEntry { id: string; tier: Tier }
export interface Group { entries: GroupEntry[]; review: boolean }

export function shuffleWith<T>(values: readonly T[], random: () => number): T[] {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

/** 難度由低到高；同分者先洗牌再做穩定排序，所以同分的先後次序隨機。 */
export function sortByDifficulty<T extends Scored>(items: readonly T[], random: () => number): T[] {
  return shuffleWith(items, random).sort((a, b) => a.difficulty - b.difficulty);
}

/** 可用題數取 10 的倍數；多餘的是難度分數最高者，題庫增加後自動計入。 */
export function usableCount(total: number): number {
  return Math.floor(total / GROUP_SIZE) * GROUP_SIZE;
}

/** 可用題庫與分層邊界不用亂數：同分依編號排序，各組之間的分層才一致，答完 12 組恰好用完 120 題。 */
export function eligible<T extends Scored>(catalog: readonly T[]): T[] {
  return [...catalog].sort((a, b) => a.difficulty - b.difficulty || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)).slice(0, usableCount(catalog.length));
}

/** 可用題庫依難度切成前 40% 易、中間 30% 中、後 30% 難。 */
export function splitTiers<T extends Scored>(sorted: readonly T[]): Record<Tier, T[]> {
  const groups = sorted.length / GROUP_SIZE;
  const easy = groups * GROUP_SHAPE.easy, mid = groups * GROUP_SHAPE.mid;
  return { easy: sorted.slice(0, easy), mid: sorted.slice(easy, easy + mid), hard: sorted.slice(easy + mid) };
}

// 某層未答對題不足時由相鄰層補：向較難的層補取最低分者，向較易的層補取最高分者。
const BORROW: Readonly<Record<Tier, readonly Tier[]>> = { easy: ['mid', 'hard'], mid: ['hard', 'easy'], hard: ['mid', 'easy'] };
const harder = (from: Tier, to: Tier) => TIERS.indexOf(to) > TIERS.indexOf(from);

export function drawGroup<T extends Scored>(catalog: readonly T[], solved: readonly string[], random: () => number): Group {
  const sorted = eligible(catalog);
  const tiers = splitTiers(sorted);
  const tierOf = new Map<string, Tier>(TIERS.flatMap(tier => tiers[tier].map(item => [item.id, tier] as const)));
  // 同一層內分數相同的題目，抽取順序隨機。
  const open = Object.fromEntries(TIERS.map(tier => [tier, sortByDifficulty(tiers[tier].filter(item => !solved.includes(item.id)), random)])) as Record<Tier, T[]>;
  if (TIERS.every(tier => open[tier].length === 0)) {
    const picked = sortByDifficulty(shuffleWith(sorted, random).slice(0, GROUP_SIZE), random);
    return { entries: picked.map(item => ({ id: item.id, tier: tierOf.get(item.id)! })), review: true };
  }
  const chosen: T[] = [];
  const need: Record<Tier, number> = { ...GROUP_SHAPE };
  for (const tier of TIERS) {
    const taken = open[tier].splice(0, need[tier]);
    chosen.push(...taken);
    need[tier] -= taken.length;
  }
  for (const tier of TIERS) {
    for (const source of BORROW[tier]) {
      if (need[tier] === 0) break;
      const taken = harder(tier, source) ? open[source].splice(0, need[tier]) : open[source].splice(Math.max(0, open[source].length - need[tier]), need[tier]);
      chosen.push(...taken);
      need[tier] -= taken.length;
    }
  }
  // 未答對題不足 10 題時，用已答對的題目補滿 10 題；補上的題目一開始就顯示為已答對。
  if (chosen.length < GROUP_SIZE) {
    const used = new Set(chosen.map(item => item.id));
    chosen.push(...shuffleWith(sorted.filter(item => solved.includes(item.id) && !used.has(item.id)), random).slice(0, GROUP_SIZE - chosen.length));
  }
  return { entries: sortByDifficulty(chosen, random).map(item => ({ id: item.id, tier: tierOf.get(item.id)! })), review: false };
}

/** 測試與端對端用的固定種子；沒有種子時用瀏覽器亂數。 */
export function randomSource(seed: string | null): () => number {
  return seed ? createRng(seed) : Math.random;
}
