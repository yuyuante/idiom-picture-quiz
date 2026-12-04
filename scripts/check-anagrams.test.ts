import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { readSourceIdioms } from './source-idioms';
import { findAnagrams, sameCharsDifferentOrder } from './check-anagrams';
import idioms from '../src/data/idioms.json';

describe('同字異序排除規則', () => {
  it('排除順序不同但字庫相同的四字說法', () => {
    expect(sameCharsDifferentOrder('水滴石穿', '滴水穿石')).toBe(true);
    expect(sameCharsDifferentOrder('刻舟求劍', '求劍刻舟')).toBe(true);
  });
  it('不排除換字、相同詞目、非四字或字數相同但重複次數不同者', () => {
    expect(sameCharsDifferentOrder('刻舟求劍', '刻船求劍')).toBe(false);
    expect(sameCharsDifferentOrder('水滴石穿', '水滴石穿')).toBe(false);
    expect(sameCharsDifferentOrder('水滴石穿', '滴水穿石頭')).toBe(false);
    expect(sameCharsDifferentOrder('人人自危', '人自自危')).toBe(false);
    expect(sameCharsDifferentOrder('人人自危', '危自人人')).toBe(true);
  });
  it('掃描非主條詞目也能抓出另一說法', () => {
    expect(findAnagrams([{ text: '水滴石穿' }], [{ text: '滴水穿石', category: '非主條成語' } as { text: string }]))
      .toEqual([{ text: '水滴石穿', alternative: '滴水穿石' }]);
  });
});

const hasRaw = existsSync('data/raw/dict_idioms_2020_20260929.xlsx');
if (!hasRaw) console.warn('略過原始資料同字異序檢查：data/raw XLSX 不存在，未驗證，不能視為通過。');
describe.skipIf(!hasRaw)('原始成語典全表比對（缺原檔時明確略過）', () => {
  it('全部 63 題均無同字異序說法，且能辨識原有的水滴石穿反例', () => {
    const source = readSourceIdioms();
    expect(source).toHaveLength(5489);
    expect(idioms).toHaveLength(63);
    expect(findAnagrams(idioms, source)).toEqual([]);
    expect(findAnagrams([{ text: '水滴石穿' }], source)).toContainEqual({ text: '水滴石穿', alternative: '滴水穿石' });
  }, 30_000);
});
