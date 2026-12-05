import { CONFIG } from './config';
import { shuffle } from './rng';
import { similarChars } from './similar-chars';
import { variantChars } from './variant-chars';
import { alternativeFormChars } from './alternative-forms';
import type { Idiom, Tile } from './types';

export function buildTiles(idiom: Idiom, catalog: readonly Idiom[]): Tile[] {
  const answer = [...idiom.text];
  if (answer.length !== CONFIG.answerLength || new Set(answer).size !== CONFIG.answerLength) {
    throw new Error('答案必須包含四個不重複的字');
  }
  const excluded = new Set([...answer, ...answer.flatMap(char => variantChars[char] ?? []), ...(alternativeFormChars[idiom.text] ?? [])]);
  const nearby = answer.flatMap(char => {
    if ((similarChars[char]?.length ?? 0) < 2) throw new Error(`尚未編寫「${char}」的形近字與義近字`);
    return similarChars[char];
  });
  const pool = [...new Set([
    ...shuffle(nearby, idiom.id),
    ...shuffle(catalog.filter(item => item.id !== idiom.id).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)).flatMap(item => [...item.text]), idiom.id),
  ])].filter(char => !excluded.has(char));
  const needed = CONFIG.tileCount - CONFIG.answerLength;
  if (pool.length < needed) throw new Error('干擾字不足二十個');
  return shuffle([...answer, ...pool.slice(0, needed)], idiom.id)
    .map((char, index) => ({ index, char, isAnswer: answer.includes(char) }));
}

export function removalIndices(id: string, tiles: readonly Tile[]): number[] {
  const indices = shuffle(tiles.filter(tile => !tile.isAnswer).map(tile => tile.index), `${id}:remove`)
    .slice(0, CONFIG.removeCount);
  if (indices.length !== CONFIG.removeCount) throw new Error('干擾字不足五個');
  return indices;
}
