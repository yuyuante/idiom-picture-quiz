export interface Idiom {
  /** 題目的永久編號，也是圖檔與進度紀錄的鍵。 */
  id: string;
  /** 關卡編號，由 candidates.json 的核可順序決定，從 1 起。 */
  level: number;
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
