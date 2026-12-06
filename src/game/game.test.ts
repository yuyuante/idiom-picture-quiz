import { describe, expect, it } from 'vitest';
import { fixtureIdioms as catalog } from './__fixtures__/idioms';
import { createGame, hintReason, transition } from './board';
import type { GameState } from './board';
import { CONFIG } from './config';
import { rewardSolve } from './coins';
import { initialProgress, loadProgress, saveProgress, validateProgress } from './progress';
import type { StoragePort } from './progress';
import { buildTiles, removalIndices } from './tiles';
import type { Progress } from './types';

const game = (coins = 0) => createGame(catalog[0], catalog, { ...initialProgress(), coins });
const selectChar = (state: GameState, char: string) => transition(state, { type: 'select', index: state.tiles.find(tile => tile.char === char)!.index });
const solve = (state: GameState) => [...state.idiom.text].reduce(selectChar, state);
const storage = () => {
  const values = new Map<string, string>();
  return { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } };
};

describe('字庫與可重現亂數', () => {
  it.each(catalog)('$text 有二十四個不重複字及全部答案字', idiom => {
    const tiles = buildTiles(idiom, catalog);
    expect(tiles).toHaveLength(24);
    expect(new Set(tiles.map(tile => tile.char)).size).toBe(24);
    expect(tiles.filter(tile => tile.isAnswer).map(tile => tile.char).sort()).toEqual([...idiom.text].sort());
    expect(buildTiles(idiom, catalog)).toEqual(tiles);
    const removed = removalIndices(idiom.id, tiles);
    expect(removalIndices(idiom.id, tiles)).toEqual(removed);
    expect(new Set(removed).size).toBe(5);
    expect(tiles.filter(tile => !removed.includes(tile.index))).toHaveLength(19);
    expect(tiles.filter(tile => tile.isAnswer).every(tile => !removed.includes(tile.index))).toBe(true);
  });
});

describe('作答狀態與獎勵', () => {
  it('填最左空格、連點不重複、退回後再填', () => {
    const start = game();
    let state = selectChar(start, '畫');
    for (let i = 0; i < 5; i++) state = selectChar(state, '畫');
    expect(state.slots.filter(slot => slot.tileIndex !== null)).toHaveLength(1);
    state = selectChar(state, '蛇');
    state = transition(state, { type: 'return', index: 0 });
    state = selectChar(state, '添');
    expect(state.tiles[state.slots[0].tileIndex!].char).toBe('添');
    expect(state.tiles[state.slots[1].tileIndex!].char).toBe('蛇');
  });
  it('答錯保留字、不扣款，判定中忽略所有點擊', () => {
    let state = game(50);
    for (const tile of state.tiles.filter(tile => !tile.isAnswer).slice(0, 4)) state = transition(state, { type: 'select', index: tile.index });
    expect(state.status).toBe('wrong');
    expect(state.progress.coins).toBe(50);
    const slots = state.slots;
    for (const action of [{ type: 'select', index: 8 }, { type: 'return', index: 0 }, { type: 'reveal' }, { type: 'remove' }] as const) expect(transition(state, action)).toBe(state);
    state = transition(state, { type: 'finish-wrong' });
    expect(state.slots).toBe(slots);
    expect(transition(state, { type: 'select', index: 8 })).toBe(state);
    state = transition(state, { type: 'return', index: 0 });
    expect(state.slots[0].tileIndex).toBeNull();
  });
  it('滿四格立即答對，只獎勵一次並解鎖下一關', () => {
    const state = solve(game());
    expect(state.status).toBe('correct');
    expect(state.progress).toMatchObject({ coins: 10, solved: ['01'], unlockedLevel: 2 });
    expect(selectChar(state, '畫')).toBe(state);
    expect(transition(state, { type: 'return', index: 0 })).toBe(state);
    const replay = solve(createGame(catalog[0], catalog, state.progress));
    expect(replay.progress.coins).toBe(10);
    expect(hintReason(replay, 'reveal')).toBe('已答對');
    expect(hintReason(replay, 'remove')).toBe('已答對');
    const beforeSolve = createGame(catalog[0], catalog, state.progress);
    expect(transition(beforeSolve, { type: 'reveal' })).toBe(beforeSolve);
  });
  it('最後一關不解鎖下一關', () => {
    const last = { ...catalog[0], id: '28', level: 127 };
    const state = solve(createGame(last, [...catalog, last], initialProgress()));
    expect(state.progress.unlockedLevel).toBe(127);
    expect(rewardSolve(state.progress, last)).toBe(state.progress);
  });
  it('解鎖依關卡編號而非題目編號：編號 02 排在第 5 關，答對後解鎖第 6 關', () => {
    const moved = { ...catalog[1], id: '02', level: 5 };
    const state = solve(createGame(moved, [...catalog, moved], initialProgress()));
    expect(state.progress.unlockedLevel).toBe(6);
  });
});

describe('提示的扣款與狀態', () => {
  it('退回目標格的錯字並鎖定正確字；鎖定格不能退回或重選', () => {
    let state = game(30);
    const wrong = state.tiles.find(tile => !tile.isAnswer)!;
    state = transition(state, { type: 'select', index: wrong.index });
    state = transition(state, { type: 'reveal' });
    expect(state.tiles[state.slots[0].tileIndex!].char).toBe('畫');
    expect(state.slots[0].locked).toBe(true);
    expect(state.progress.coins).toBe(0);
    expect(state.progress.hints['01'].revealed).toEqual([0]);
    expect(transition(state, { type: 'return', index: 0 })).toBe(state);
    expect(selectChar(state, '畫')).toBe(state);
    state = transition(state, { type: 'select', index: wrong.index });
    expect(state.slots[1].tileIndex).toBe(wrong.index);
  });
  it('正確字在其他格時搬到目標格', () => {
    let state = selectChar(selectChar(game(30), '蛇'), '畫');
    state = transition(state, { type: 'reveal' });
    expect(state.tiles[state.slots[0].tileIndex!].char).toBe('畫');
    expect(state.slots[1].tileIndex).toBeNull();
  });
  it('揭開使四格填滿時判定，全部鎖定後不能再購買', () => {
    let state = game(120);
    for (let i = 0; i < 4; i++) state = transition(state, { type: 'reveal' });
    expect(state.status).toBe('correct');
    expect(state.slots.every(slot => slot.locked)).toBe(true);
    expect(state.progress.coins).toBe(10);
    expect(transition(state, { type: 'reveal' })).toBe(state);
    const restored = createGame(catalog[0], catalog, state.progress);
    expect(restored.status).toBe('correct');
    expect(restored.progress.coins).toBe(10);
  });
  it('移除已填的干擾字，同題不能重複購買或重選移除字', () => {
    let state = game(100);
    const indices = removalIndices(state.idiom.id, state.tiles);
    state = transition(state, { type: 'select', index: indices[0] });
    state = transition(state, { type: 'remove' });
    expect(state.slots[0].tileIndex).toBeNull();
    expect(state.progress.coins).toBe(80);
    expect(state.progress.hints['01'].removedTiles).toEqual(indices);
    expect(transition(state, { type: 'remove' })).toBe(state);
    expect(transition(state, { type: 'select', index: indices[0] })).toBe(state);
    expect(hintReason(state, 'remove')).toBe('已使用');
  });
  it('金幣不足不能購買，重複操作餘額不為負', () => {
    for (const coins of [0, 19, 20, 29, 30, 50, 200]) {
      let state = game(coins);
      if (coins < 30) expect(transition(state, { type: 'reveal' })).toBe(state);
      if (coins < 20) expect(transition(state, { type: 'remove' })).toBe(state);
      for (let i = 0; i < 10; i++) {
        state = transition(transition(state, { type: 'remove' }), { type: 'reveal' });
        expect(state.progress.coins).toBeGreaterThanOrEqual(0);
      }
    }
  });
  it('提示與扣款整份保存；重新載入只重建鎖定格', () => {
    let state = transition(transition(game(50), { type: 'remove' }), { type: 'reveal' });
    state = selectChar(state, '蛇');
    const port = storage();
    expect(saveProgress(state.progress, () => port)).toBe(true);
    const loaded = loadProgress(catalog, () => port);
    expect(loaded).toEqual({ progress: state.progress, failed: false });
    const restored = createGame(catalog[0], catalog, loaded.progress);
    expect(restored.slots[0].locked).toBe(true);
    expect(restored.slots[1].tileIndex).toBeNull();
    expect(restored.progress.coins).toBe(0);
    expect(hintReason(restored, 'remove')).toBe('已使用');
    expect(hintReason(restored, 'reveal')).toBe('金幣不足');
  });
});

describe('進度逐項驗證與儲存例外', () => {
  const badCases: [string, unknown][] = [
    ['根值為空', null], ['根值為陣列', []], ['缺欄位', {}], ['版本錯誤', { ...initialProgress(), version: 2 }],
    ['關卡為字串', { ...initialProgress(), unlockedLevel: '1' }], ['關卡為零', { ...initialProgress(), unlockedLevel: 0 }],
    ['關卡超界', { ...initialProgress(), unlockedLevel: 128 }], ['關卡非整數', { ...initialProgress(), unlockedLevel: 1.5 }],
    ['金幣為負', { ...initialProgress(), coins: -1 }], ['金幣非整數', { ...initialProgress(), coins: 0.5 }],
    ['金幣型別錯誤', { ...initialProgress(), coins: '30' }], ['答對清單非陣列', { ...initialProgress(), solved: {} }],
    ['答對編號無效', { ...initialProgress(), solved: ['04'] }], ['答對編號型別錯誤', { ...initialProgress(), solved: [1] }],
    ['答對編號重複', { ...initialProgress(), solved: ['01', '01'] }], ['提示為空值', { ...initialProgress(), hints: null }],
    ['提示為陣列', { ...initialProgress(), hints: [] }], ['提示鍵無效', { ...initialProgress(), hints: { '04': { revealed: [], removedTiles: [] } } }],
    ...[
      null, [], {}, { revealed: null, removedTiles: [] }, { revealed: [], removedTiles: null },
      { revealed: [-1], removedTiles: [] }, { revealed: [4], removedTiles: [] }, { revealed: [0.5], removedTiles: [] },
      { revealed: ['0'], removedTiles: [] }, { revealed: [0, 0], removedTiles: [] },
      { revealed: [], removedTiles: [1] }, { revealed: [], removedTiles: [0, 0, 0, 0, 0] },
    ].map((hint, i): [string, unknown] => [`提示內容不合格 ${i}`, { ...initialProgress(), hints: { '01': hint } }]),
  ];
  it.each(badCases)('%s 整份回到初始值', (_name, value) => {
    expect(validateProgress(value, catalog)).toBeNull();
    const port = storage();
    port.setItem(CONFIG.storageKey, JSON.stringify(value));
    expect(loadProgress(catalog, () => port)).toEqual({ progress: initialProgress(), failed: true });
  });
  it('毀損 JSON 回到初始值', () => {
    const port = storage(); port.setItem(CONFIG.storageKey, '{');
    expect(loadProgress(catalog, () => port)).toEqual({ progress: initialProgress(), failed: true });
  });
  it('無儲存資料正常使用初始值', () => {
    expect(loadProgress(catalog, storage)).toEqual({ progress: initialProgress(), failed: false });
  });
  it('一致性修正保留較高關卡並限制上限', () => {
    expect(validateProgress({ ...initialProgress(), solved: ['03'] }, catalog)?.unlockedLevel).toBe(4);
    expect(validateProgress({ ...initialProgress(), unlockedLevel: 20, solved: ['01'] }, catalog)?.unlockedLevel).toBe(20);
    const last = { ...catalog[0], id: '28', level: 127 };
    expect(validateProgress({ ...initialProgress(), solved: ['28'] }, [...catalog, last])?.unlockedLevel).toBe(127);
    const moved = { ...catalog[1], id: '02', level: 5 };
    expect(validateProgress({ ...initialProgress(), solved: ['02'] }, [catalog[0], moved])?.unlockedLevel).toBe(6);
  });
  it('驗證時拋出例外也視為不合格', () => {
    const value = Object.defineProperty({}, 'version', { get() { throw new Error('驗證失敗'); } });
    expect(validateProgress(value, catalog)).toBeNull();
  });
  it('舊存檔的移除位置依目前字庫重算，題庫增加後不會讓整份進度重設', () => {
    // 2026-12-06 規格變更：題庫增加會改變每題字庫，舊存檔的移除位置不能照舊值比對。
    const state = transition(game(20), { type: 'remove' });
    expect(validateProgress(state.progress, catalog)).toEqual(state.progress);
    const stale: Progress = structuredClone(state.progress);
    stale.hints['01'].removedTiles.reverse();
    expect(validateProgress(stale, catalog)).toEqual(state.progress);
    const broken: Progress = structuredClone(state.progress);
    broken.hints['01'].removedTiles = [0, 1, 2, 3, 99];
    expect(validateProgress(broken, catalog)).toBeNull();
  });
  it('取得或讀取儲存物件失敗會回報，仍能遊玩', () => {
    const throwing = () => { throw new Error('存取受阻'); };
    for (const provider of [throwing, () => ({ getItem: throwing, setItem: throwing })]) {
      const loaded = loadProgress(catalog, provider);
      expect(loaded).toEqual({ progress: initialProgress(), failed: true });
      expect(solve(createGame(catalog[0], catalog, loaded.progress)).status).toBe('correct');
    }
  });
  it('寫入失敗不崩潰、不丟失記憶體進度', () => {
    const state = solve(game());
    const port: StoragePort = { getItem: () => null, setItem: () => { throw new Error('容量不足'); } };
    expect(saveProgress(state.progress, () => port)).toBe(false);
    expect(saveProgress(state.progress, () => { throw new Error('存取受阻'); })).toBe(false);
    expect(state.progress.coins).toBe(10);
    expect(state.progress.solved).toEqual(['01']);
  });
});
