import { describe, expect, it } from 'vitest';
import { createRng } from './rng';
import { drawGroup, eligible, GROUP_SHAPE, GROUP_SIZE, sortByDifficulty, splitTiers, usableCount } from './groups';
import { doneIds, isComplete, loadGroup, newGroupState, saveGroup } from './group-store';
import { initialProgress } from './progress';
import type { Idiom } from './types';
import { fixtureIdioms } from './__fixtures__/idioms';

// 難度分數 4 至 15 循環，故意製造大量同分。
const make = (n: number): Idiom[] => Array.from({ length: n }, (_, i) => ({ ...fixtureIdioms[0]!, id: String(i + 1).padStart(3, '0'), difficulty: 4 + ((i * 7) % 12) }));
const byId = (catalog: readonly Idiom[]) => new Map(catalog.map(item => [item.id, item]));
const tierCounts = (group: ReturnType<typeof drawGroup>) => ({
  easy: group.entries.filter(entry => entry.tier === 'easy').length,
  mid: group.entries.filter(entry => entry.tier === 'mid').length,
  hard: group.entries.filter(entry => entry.tier === 'hard').length,
});

describe('可用題數與分層', () => {
  it('可用題數取 10 的倍數', () => {
    expect([0, 9, 10, 19, 20, 105, 127].map(usableCount)).toEqual([0, 0, 10, 10, 20, 100, 120]);
  });
  it('多餘的題目是難度分數最高者，同分依編號，絕不排除分數較低者，且與題庫排列無關', () => {
    const catalog = make(127);
    const sortedScores = catalog.map(item => item.difficulty).sort((a, b) => a - b);
    const kept = eligible(catalog);
    expect(kept).toHaveLength(120);
    expect(kept.map(item => item.difficulty)).toEqual(sortedScores.slice(0, 120));
    expect(eligible([...catalog].reverse()).map(item => item.id)).toEqual(kept.map(item => item.id));
  });
  it('120 題分成 48、36、36，分數由低到高不倒退', () => {
    const tiers = splitTiers(eligible(make(127)));
    expect([tiers.easy.length, tiers.mid.length, tiers.hard.length]).toEqual([48, 36, 36]);
    const all = [...tiers.easy, ...tiers.mid, ...tiers.hard].map(item => item.difficulty);
    expect(all).toEqual([...all].sort((a, b) => a - b));
  });
  it('同分者的先後次序隨機：不同種子會給出不同次序', () => {
    const catalog = make(40);
    const orders = new Set(Array.from({ length: 12 }, (_, i) => sortByDifficulty(catalog, createRng('s' + i)).map(item => item.id).join()));
    expect(orders.size).toBeGreaterThan(1);
    for (const order of orders) {
      const scores = order.split(',').map(id => byId(catalog).get(id)!.difficulty);
      expect(scores).toEqual([...scores].sort((a, b) => a - b));
    }
  });
});

describe('抽一組', () => {
  it('每組 10 題：易 4、中 3、難 3，組內由易到難，同種子結果相同', () => {
    const catalog = make(127);
    const group = drawGroup(catalog, [], createRng('seed'));
    expect(group.review).toBe(false);
    expect(group.entries).toHaveLength(GROUP_SIZE);
    expect(tierCounts(group)).toEqual(GROUP_SHAPE);
    const scores = group.entries.map(entry => byId(catalog).get(entry.id)!.difficulty);
    expect(scores).toEqual([...scores].sort((a, b) => a - b));
    expect(drawGroup(catalog, [], createRng('seed'))).toEqual(group);
  });
  it('第一組取各層最低分者：分數愈高的愈晚出現', () => {
    const catalog = make(127);
    const tiers = splitTiers(eligible(catalog));
    const group = drawGroup(catalog, [], createRng('seed'));
    for (const tier of ['easy', 'mid', 'hard'] as const) {
      const lowest = tiers[tier].slice(0, GROUP_SHAPE[tier]).map(item => item.difficulty);
      const picked = group.entries.filter(entry => entry.tier === tier).map(entry => byId(catalog).get(entry.id)!.difficulty);
      expect(picked.sort((a, b) => a - b)).toEqual(lowest);
    }
  });
  it('依序答完 12 組，120 題各出現一次，每組都是 4、3、3，且各層分數單調不降', () => {
    const catalog = make(127);
    const solved: string[] = [];
    const seen: string[] = [];
    const lastByTier = { easy: 0, mid: 0, hard: 0 };
    const tiers = splitTiers(eligible(catalog));
    const tierOf = new Map(['easy', 'mid', 'hard'].flatMap(tier => tiers[tier as 'easy'].map(item => [item.id, tier] as const)));
    for (let round = 0; round < 12; round++) {
      const group = drawGroup(catalog, solved, createRng('r' + round));
      expect(group.review).toBe(false);
      expect(tierCounts(group)).toEqual(GROUP_SHAPE);
      for (const entry of group.entries) {
        const score = byId(catalog).get(entry.id)!.difficulty;
        // 分層邊界固定，同層題目的分數由低到高用完，所以後面的組不會抽到比前面更低分的同層題。
        expect(tierOf.get(entry.id)).toBe(entry.tier);
        expect(score).toBeGreaterThanOrEqual(lastByTier[entry.tier]);
        expect(solved).not.toContain(entry.id);
      }
      for (const tier of ['easy', 'mid', 'hard'] as const) lastByTier[tier] = Math.max(lastByTier[tier], ...group.entries.filter(entry => entry.tier === tier).map(entry => byId(catalog).get(entry.id)!.difficulty));
      solved.push(...group.entries.map(entry => entry.id));
      seen.push(...group.entries.map(entry => entry.id));
    }
    expect(new Set(seen).size).toBe(120);
  });
  it('某層答完時由相鄰層補足 10 題，已答對的題不會重抽', () => {
    const catalog = make(127);
    const tiers = splitTiers(eligible(catalog));
    const solved = tiers.easy.map(item => item.id);
    const group = drawGroup(catalog, solved, createRng('seed'));
    expect(group.entries).toHaveLength(10);
    expect(group.entries.every(entry => !solved.includes(entry.id))).toBe(true);
    expect(group.entries.filter(entry => entry.tier === 'easy')).toHaveLength(0);
    expect(new Set(group.entries.map(entry => entry.id)).size).toBe(10);
  });
  it('未答對題不足 10 題時，用已答對的題補滿 10 題，補上的題目不重複', () => {
    const catalog = make(20);
    const tiers = splitTiers(eligible(catalog));
    const all = [...tiers.easy, ...tiers.mid, ...tiers.hard].map(item => item.id);
    const solved = all.slice(0, 15);
    const group = drawGroup(catalog, solved, createRng('seed'));
    const ids = group.entries.map(entry => entry.id);
    expect(group.review).toBe(false);
    expect(ids).toHaveLength(10);
    expect(new Set(ids).size).toBe(10);
    for (const open of all.slice(15)) expect(ids).toContain(open);
    expect(ids.filter(id => solved.includes(id))).toHaveLength(5);
  });
  it('可用題庫全部答對後進入複習組：10 題不重複，由易到難', () => {
    const catalog = make(127);
    const usable = eligible(catalog).map(item => item.id);
    const group = drawGroup(catalog, usable, createRng('seed'));
    expect(group.review).toBe(true);
    expect(new Set(group.entries.map(entry => entry.id)).size).toBe(10);
    expect(group.entries.every(entry => usable.includes(entry.id))).toBe(true);
    const scores = group.entries.map(entry => byId(catalog).get(entry.id)!.difficulty);
    expect(scores).toEqual([...scores].sort((a, b) => a - b));
  });
  it('題數不是 10 的倍數時，多餘的最難題在補題前不會出現在任何一組', () => {
    const catalog = make(105);
    const hardest = [...catalog].sort((a, b) => b.difficulty - a.difficulty).slice(0, 5).map(item => item.difficulty);
    const solved: string[] = [];
    for (let round = 0; round < 10; round++) {
      const group = drawGroup(catalog, solved, createRng('r' + round));
      for (const entry of group.entries) expect(byId(catalog).get(entry.id)!.difficulty).toBeLessThanOrEqual(Math.min(...hardest));
      solved.push(...group.entries.map(entry => entry.id));
    }
    expect(solved).toHaveLength(100);
  });
});

describe('組別存檔', () => {
  const memory = () => { const values = new Map<string, string>(); return { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } }; };
  const catalog = make(127);
  const state = () => newGroupState(drawGroup(catalog, [], createRng('seed')));
  it('存檔後可原樣讀回，未完成的一組沿用', () => {
    const port = memory();
    const group = state();
    expect(saveGroup(group, () => port)).toBe(true);
    expect(loadGroup(catalog, initialProgress(), () => port)).toEqual(group);
  });
  it('整組答完後讀取回傳 null，讓呼叫端重抽', () => {
    const port = memory();
    const group = state();
    saveGroup(group, () => port);
    const progress = { ...initialProgress(), solved: group.entries.map(entry => entry.id) };
    expect(isComplete(group, progress)).toBe(true);
    expect(loadGroup(catalog, progress, () => port)).toBeNull();
  });
  it('題目已不在題庫就丟掉該題；全部都不在則回傳 null', () => {
    const port = memory();
    const group = state();
    saveGroup(group, () => port);
    const gone = group.entries[0]!.id;
    const loaded = loadGroup(catalog.filter(item => item.id !== gone), initialProgress(), () => port)!;
    expect(loaded.entries.map(entry => entry.id)).not.toContain(gone);
    expect(loaded.entries).toHaveLength(9);
    expect(loadGroup([], initialProgress(), () => port)).toBeNull();
  });
  it('混有格式不合格的項目時整份存檔作廢，不沿用殘缺的一組', () => {
    const port = memory();
    const group = state();
    port.setItem('idiom-picture-quiz:group:v1', JSON.stringify({ version: 1, review: false, done: [], entries: [...group.entries.slice(0, 9), { id: 5, tier: 'easy' }] }));
    expect(loadGroup(catalog, initialProgress(), () => port)).toBeNull();
    port.setItem('idiom-picture-quiz:group:v1', JSON.stringify({ version: 1, review: false, done: [1], entries: group.entries }));
    expect(loadGroup(catalog, initialProgress(), () => port)).toBeNull();
  });
  it.each(['{', 'null', '[]', '{"version":2}', '{"version":1,"entries":"x","done":[],"review":false}', '{"version":1,"entries":[{"id":"001","tier":"x"}],"done":[],"review":false}'])('毀損或不合格的存檔 %s 回傳 null', raw => {
    const port = memory();
    port.setItem('idiom-picture-quiz:group:v1', raw);
    expect(loadGroup(catalog, initialProgress(), () => port)).toBeNull();
  });
  it('儲存空間拋例外時讀寫都不中斷', () => {
    const broken = () => { throw new Error('壞了'); };
    expect(loadGroup(catalog, initialProgress(), broken)).toBeNull();
    expect(saveGroup(state(), broken)).toBe(false);
  });
  it('複習組以組內紀錄計算完成度，不受總進度影響', () => {
    const group = { ...state(), review: true };
    const progress = { ...initialProgress(), solved: group.entries.map(entry => entry.id) };
    expect(doneIds(group, progress)).toEqual([]);
    expect(isComplete(group, progress)).toBe(false);
    expect(isComplete({ ...group, done: group.entries.map(entry => entry.id) }, progress)).toBe(true);
  });
});
