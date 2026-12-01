export interface Idiom {
  id: string;
  entryId: string;
  text: string;
  zhuyin: string;
  definition: string;
  sourceUrl: string;
  image: string;
}
export interface Tile { index: number; char: string; isAnswer: boolean }
export interface Slot { tileIndex: number | null; locked: boolean }
export interface HintState { revealed: number[]; removedTiles: number[] }
export interface Progress {
  version: 1;
  unlockedLevel: number;
  solved: string[];
  coins: number;
  hints: Record<string, HintState>;
}
