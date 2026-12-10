import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { readSourceIdioms } from './source-idioms';
import { acceptedOrders, findAnagrams, sameCharsDifferentOrder } from './check-anagrams';
import idioms from '../src/data/idioms.json';

describe('同字異序判定（2026-12-06 起改為接受，不再排除）', () => {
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
  it('可接受說法清單由主條寫法開頭，並含非主條同字集詞目', () => {
    expect(acceptedOrders('杯弓蛇影', [{ text: '蛇影杯弓' }, { text: '杯蛇弓影' }, { text: '杯弓蛇影' }, { text: '刻船求劍' }]))
      .toEqual(['杯弓蛇影', '杯蛇弓影', '蛇影杯弓']);
  });
  it('掃描非主條詞目也能抓出另一說法', () => {
    expect(findAnagrams([{ text: '水滴石穿' }], [{ text: '滴水穿石', category: '非主條成語' } as { text: string }]))
      .toEqual([{ text: '水滴石穿', alternative: '滴水穿石' }]);
  });
});

const hasRaw = existsSync('data/raw/dict_idioms_2020_20260929.xlsx');
if (!hasRaw) console.warn('略過原始資料同字異序檢查：data/raw XLSX 不存在，未驗證，不能視為通過。');
describe.skipIf(!hasRaw)('原始成語典全表比對（缺原檔時明確略過）', () => {
  it('185 題的可接受說法含主條與全表（含非主條）的所有同字異序詞目，且能辨識水滴石穿的另兩種說法', () => {
    const source = readSourceIdioms();
    expect(source).toHaveLength(5489);
    expect(idioms).toHaveLength(185);
    for (const idiom of idioms) {
      expect(idiom.accepted[0], idiom.text).toBe(idiom.text);
      const found = findAnagrams([idiom], source).map(match => match.alternative);
      expect(new Set(idiom.accepted.slice(1)), idiom.text).toEqual(new Set(found));
    }
    expect(acceptedOrders('水滴石穿', source)).toEqual(['水滴石穿', '滴水石穿', '滴水穿石']);
    expect(idioms.filter(item => item.accepted.length > 1).length).toBeGreaterThanOrEqual(23);
  }, 30_000);
});
