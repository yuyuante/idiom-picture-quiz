import { beforeAll, describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import idioms from './idioms.json';
import candidates from '../../data/candidates.json';
import baseline from '../../data/stage-5-baseline.json';
import { readSourceIdioms } from '../../scripts/source-idioms';
import type { SourceIdiom } from '../../scripts/source-idioms';
import { buildTiles, removalIndices } from '../game/tiles';
import { similarChars } from '../game/similar-chars';
import { variantChars } from '../game/variant-chars';
import { alternativeFormChars } from '../game/alternative-forms';

// 第 5 階段基準資料沒有關卡編號，回歸測試用 level 0 補齊型別。
const legacy = <T extends object>(item: T) => ({ ...item, level: 0 });
let source: SourceIdiom[];
beforeAll(() => { source = readSourceIdioms(); }, 30_000);

describe('正式題庫', () => {
  it('手寫異體字表涵蓋 71 題的 284 個答案字及保留的舊題回歸用字', () => {
    const answer = idioms.flatMap(idiom => [...idiom.text]);
    expect(answer).toHaveLength(284);
    expect(Object.keys(variantChars).sort()).toEqual([...new Set([...answer, ...baseline.idioms.flatMap(item => [...item.text])])].sort());
    for (const [char, variants] of Object.entries(variantChars)) {
      expect(new Set(variants).size).toBe(variants.length);
      expect(variants).not.toContain(char);
      expect(variants.every(value => [...value].length === 1)).toBe(true);
    }
  });

  it.each(idioms)('$id $text 的近似字及 24 字字庫不含答案異體字', idiom => {
    const forbidden = [...idiom.text].flatMap(char => variantChars[char]!);
    const tiles = buildTiles(idiom, idioms);
    expect(tiles).toHaveLength(24);
    for (const variant of forbidden) {
      expect(tiles.map(tile => tile.char), `${idiom.text} 不得出現 ${variant}`).not.toContain(variant);
    }
    for (const char of idiom.text) {
      for (const variant of variantChars[char]!) expect(similarChars[char]).not.toContain(variant);
    }
  });

  it.each([
    ['鵰', '雕'], ['嘗', '嚐'], ['沉', '沈'],
    ['針', '鍼'], ['衛', '衞'], ['螂', '蜋'], ['薦', '荐'], ['雞', '鷄'], ['張', '张'],
    ['繭', '茧'], ['縛', '缚'], ['甕', '瓮'], ['甕', '罋'], ['瓶', '缾'],
    ['杯', '盃'], ['杯', '桮'], ['一', '壹'],
  ])('明確排除 %s／%s，所有含該答案字的正式或舊題回歸關卡均適用', (answer, variant) => {
    expect(variantChars[answer]).toContain(variant);
    expect(similarChars[answer]).not.toContain(variant);
    const levels = [...idioms, ...baseline.idioms.map(legacy)].filter(idiom => idiom.text.includes(answer));
    expect(levels.length).toBeGreaterThan(0);
    for (const idiom of levels) {
      const chars = buildTiles(idiom, idioms).map(tile => tile.char);
      expect(chars).toHaveLength(24);
      expect(chars).toContain(answer);
      expect(chars).not.toContain(variant);
    }
  });

  it('替代說法排除表的題目都存在，且排除字不在該題字庫', () => {
    expect(Object.keys(alternativeFormChars).length).toBeGreaterThan(0);
    for (const [text, chars] of Object.entries(alternativeFormChars)) {
      const idiom = idioms.find(item => item.text === text);
      expect(idiom, text).toBeDefined();
      const tiles = buildTiles(idiom!, idioms).map(tile => tile.char);
      for (const char of chars) expect(tiles, `${text} 不得出現 ${char}`).not.toContain(char);
    }
  });

  it('每題 24 字字庫都拼不出《成語典》任何其他四字詞目（含非主條）', () => {
    const found: string[] = [];
    for (const idiom of idioms) {
      const chars = new Set(buildTiles(idiom, idioms).map(tile => tile.char));
      for (const row of source) {
        const letters = [...row.text];
        if (letters.length === 4 && new Set(letters).size === 4 && row.text !== idiom.text && letters.every(char => chars.has(char))) {
          found.push(`${idiom.text} => ${row.text}`);
        }
      }
    }
    expect(found).toEqual([]);
  });

  it('從其他成語補字也排除異體字，不能靠異體字湊足 24 字', () => {
    const idiom = legacy(baseline.idioms.find(item => item.text === '杯弓蛇影')!);
    // 僅有 19 個合法干擾字。另提供盃、桮，仍須回報不足，不能把它們當候補。
    const catalog = [{ ...idiom, id: '候補', text: '盃桮甲乙丙丁戊己庚辛壬癸' }];
    expect(buildTiles(idiom, [...catalog, { ...idiom, id: '足額', text: '卯辰巳午未申酉戌亥' }]))
      .toHaveLength(24);
    expect(() => buildTiles(idiom, catalog)).toThrow('干擾字不足二十個');
    const chars = buildTiles(idiom, [...catalog, { ...idiom, id: '足額', text: '卯辰巳午未申酉戌亥' }])
      .map(tile => tile.char);
    expect(chars).not.toContain('盃');
    expect(chars).not.toContain('桮');
  });

  it('釜／斧錯別字陷阱保留，仍只接受《成語典》答案字', () => {
    expect(variantChars['釜']).not.toContain('斧');
    expect(variantChars['斧']).not.toContain('釜');
    expect(similarChars['釜']).toContain('斧');
    expect(similarChars['斧']).toContain('釜');
    const idiom = legacy(baseline.idioms.find(item => item.text === '破釜沉舟')!);
    const tiles = buildTiles(idiom, idioms);
    expect(tiles.find(tile => tile.char === '釜')?.isAnswer).toBe(true);
    expect(tiles.find(tile => tile.char === '斧')?.isAnswer).toBe(false);
  });

  it('71 題編號連續，詞目與正文 ID 唯一，71 筆現行紀錄、22 筆授權替換及 21 筆新增齊全', () => {
    expect(idioms).toHaveLength(71);
    expect(idioms.map(item => item.id).sort()).toEqual(Array.from({ length: 71 }, (_, index) => String(index + 1).padStart(2, '0')));
    expect(candidates.levelOrderApproval).toBeTruthy();
    expect(idioms.map(item => item.id)).toEqual(candidates.levelOrder);
    expect(idioms.map(item => item.level)).toEqual(Array.from({ length: 71 }, (_, index) => index + 1));
    expect(new Set(idioms.map(item => item.text)).size).toBe(71);
    expect(new Set(idioms.map(item => item.entryId)).size).toBe(71);
    expect(candidates.candidates).toHaveLength(71);
    expect(candidates.additions.map(item => item.text)).toEqual(['破鏡重圓', '因噎廢食', '一丘之貉', '水落石出', '閉門造車', '過河拆橋', '開門見山', '杯盤狼藉', '呆若木雞', '斬草除根', '木已成舟', '漏網之魚', '疊床架屋', '勢如破竹', '入木三分', '門可羅雀', '歧路亡羊', '愛屋及烏', '自投羅網', '一葉知秋', '同舟共濟']);
    expect(candidates.additions.every(item => item.approved)).toBe(true);
    expect(candidates.replacements).toHaveLength(22);
    expect(candidates.replacements.every(item => item.approved)).toBe(true);
    expect(candidates.replacementApproval).toBeTruthy();
    expect(candidates.candidates.every(item => item.isMainText)).toBe(true);
  });

  it('關卡順序清單是 71 個題目編號的排列，且每題只出現一次', () => {
    expect([...candidates.levelOrder].sort()).toEqual(candidates.selected.map(item => item.id).sort());
    expect(new Set(candidates.levelOrder).size).toBe(71);
  });

  it('字庫不受題庫排列影響：把題庫反轉後每題的 24 字完全相同', () => {
    for (const idiom of idioms) expect(buildTiles(idiom, [...idioms].reverse())).toEqual(buildTiles(idiom, idioms));
  });

  it.each(idioms)('$id $text 保留原始欄位，正文與網址 ID 對應正確', idiom => {
    const checked = candidates.candidates.find(item => item.text === idiom.text)!;
    const raw = source.find(item => item.sourceNumber === checked.sourceNumber)!;
    expect(raw).toBeDefined();
    expect(raw.sourceRow).toBe(checked.sourceRow);
    expect(raw.category).toBe('主條成語');
    expect(checked.isMainText).toBe(true);
    expect(idiom.entryId).toBe(checked.entryId);
    expect(idiom.text).toBe(raw.text);
    expect(idiom.zhuyin).toBe(raw.zhuyin);
    expect(idiom.definition).toBe(raw.definition);
    expect([...idiom.text]).toHaveLength(4);
    expect(Number.isInteger(idiom.level) && idiom.level >= 1 && idiom.level <= 71).toBe(true);
    for (const [field, value] of Object.entries(idiom)) {
      if (field !== 'level') expect(String(value).trim().length, field).toBeGreaterThan(0);
    }
    const url = new URL(idiom.sourceUrl);
    expect(url.protocol).toBe('https:');
    expect(url.hostname).toBe('dict.idioms.moe.edu.tw');
    expect(url.pathname).toBe('/idiomView.jsp');
    expect(url.searchParams.get('ID')).toBe(idiom.entryId);
    expect(idiom.image).toBe(`images/${idiom.id}.webp`);
  });

  it.each(idioms)('$id $text 的字庫與移除結果正確且可重現', idiom => {
    for (const char of idiom.text) {
      const nearby = similarChars[char];
      expect(nearby, `${char} 的手寫近似字`).toBeDefined();
      expect(new Set(nearby).size).toBeGreaterThanOrEqual(2);
      expect(nearby).not.toContain(char);
      expect(nearby.every(value => [...value].length === 1)).toBe(true);
    }
    const tiles = buildTiles(idiom, idioms);
    expect(tiles).toHaveLength(24);
    expect(new Set(tiles.map(tile => tile.char)).size).toBe(24);
    expect(tiles.filter(tile => tile.isAnswer).map(tile => tile.char).sort()).toEqual([...idiom.text].sort());
    expect(buildTiles(idiom, idioms)).toEqual(tiles);
    const removed = removalIndices(idiom.id, tiles);
    expect(removed).toHaveLength(5);
    expect(new Set(removed).size).toBe(5);
    expect(removalIndices(idiom.id, buildTiles(idiom, idioms))).toEqual(removed);
    expect(removed.every(index => !tiles[index]!.isAnswer)).toBe(true);
    const remaining = tiles.filter(tile => !removed.includes(tile.index));
    expect(remaining).toHaveLength(19);
    expect(remaining.filter(tile => tile.isAnswer)).toHaveLength(4);
  });

  it('授權說明是官方原檔，姓名標示含實際版本', () => {
    const pdf = readFileSync('public/license/idioms-usage.pdf');
    expect(createHash('sha256').update(pdf).digest('hex')).toBe('ce154de2a9fb1eee4a591d2fa0d8cef2437f82e72d21fecdd5098d85d81ac8ad');
    expect(readFileSync('public/license/attribution.txt', 'utf8')).toBe('中華民國教育部（Ministry of Education, R.O.C.）。《成語典》（版本編號：dict_idioms_2020_20260929）網址：http://dict.idioms.moe.edu.tw/\n');
  });
});
