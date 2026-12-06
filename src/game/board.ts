import { CONFIG } from './config';
import { canAfford, rewardSolve } from './coins';
import { buildTiles, removalIndices } from './tiles';
import type { Idiom, Progress, Slot, Tile } from './types';

export interface GameState {
  idiom: Idiom;
  tiles: Tile[];
  slots: Slot[];
  progress: Progress;
  status: 'playing' | 'wrong' | 'correct';
}
export type Action = { type: 'select'; index: number } | { type: 'return'; index: number }
  | { type: 'reveal' } | { type: 'remove' } | { type: 'finish-wrong' };

export function createGame(idiom: Idiom, catalog: readonly Idiom[], progress: Progress): GameState {
  const tiles = buildTiles(idiom, catalog);
  const revealed = progress.hints[idiom.id]?.revealed ?? [];
  const slots = [...idiom.text].map((char, index) => ({
    tileIndex: revealed.includes(index) ? tiles.find(tile => tile.char === char)!.index : null,
    locked: revealed.includes(index),
  }));
  const game: GameState = { idiom, tiles, slots, progress, status: 'playing' };
  return judge(game);
}

export function hintReason(game: GameState, kind: 'reveal' | 'remove'): string | null {
  if (game.progress.solved.includes(game.idiom.id)) return '已答對';
  if (kind === 'remove' && game.progress.hints[game.idiom.id]?.removedTiles.length) return '已使用';
  if (kind === 'reveal' && game.slots.every(slot => slot.locked)) return '已全部揭開';
  if (game.status !== 'playing') return '判定中';
  if (!canAfford(game.progress.coins, kind === 'reveal' ? CONFIG.revealCost : CONFIG.removeCost)) return '金幣不足';
  return null;
}

function judge(game: GameState): GameState {
  if (game.slots.some(slot => slot.tileIndex === null)) return game;
  const answer = game.slots.map(slot => game.tiles[slot.tileIndex!].char).join('');
  return game.idiom.accepted.includes(answer)
    ? { ...game, status: 'correct', progress: rewardSolve(game.progress, game.idiom) }
    : { ...game, status: 'wrong' };
}

export function transition(game: GameState, action: Action): GameState {
  if (action.type === 'finish-wrong') return game.status === 'wrong' ? { ...game, status: 'playing' } : game;
  if (game.status !== 'playing') return game;
  const slots = game.slots.map(slot => ({ ...slot }));
  if (action.type === 'select') {
    const empty = slots.find(slot => !slot.locked && slot.tileIndex === null);
    if (!empty || !game.tiles.some(tile => tile.index === action.index)
      || slots.some(slot => slot.tileIndex === action.index)
      || game.progress.hints[game.idiom.id]?.removedTiles.includes(action.index)) return game;
    empty.tileIndex = action.index;
  } else if (action.type === 'return') {
    const slot = slots[action.index];
    if (!slot || slot.locked || slot.tileIndex === null) return game;
    slot.tileIndex = null;
  } else {
    if (hintReason(game, action.type)) return game;
    const oldHint = game.progress.hints[game.idiom.id] ?? { revealed: [], removedTiles: [] };
    let hint = { revealed: [...oldHint.revealed], removedTiles: [...oldHint.removedTiles] };
    if (action.type === 'reveal') {
      const index = slots.findIndex(slot => !slot.locked);
      const tileIndex = game.tiles.find(tile => tile.char === [...game.idiom.text][index])!.index;
      for (const slot of slots) if (slot.tileIndex === tileIndex) slot.tileIndex = null;
      slots[index] = { tileIndex, locked: true };
      hint.revealed.push(index);
    } else {
      hint = { ...hint, removedTiles: removalIndices(game.idiom.id, game.tiles) };
      for (const slot of slots) if (slot.tileIndex !== null && hint.removedTiles.includes(slot.tileIndex)) slot.tileIndex = null;
    }
    const progress: Progress = {
      ...game.progress,
      coins: game.progress.coins - (action.type === 'reveal' ? CONFIG.revealCost : CONFIG.removeCost),
      hints: { ...game.progress.hints, [game.idiom.id]: hint },
    };
    return judge({ ...game, slots, progress });
  }
  return judge({ ...game, slots });
}
