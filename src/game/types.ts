export interface Idiom {
  id: string;
  entryId: string;
  text: string;
  zhuyin: string;
  definition: string;
  sourceUrl: string;
  image: string;
}
/** 分鏡區塊，單位為圖片寬高的百分比，由上到下依序播放。 */
export interface Panel { x: number; y: number; w: number; h: number }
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
