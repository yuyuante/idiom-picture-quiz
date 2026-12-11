import { beforeAll, describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import idioms from './idioms.json';
import candidates from '../../data/candidates.json';
import difficultyScores from '../../data/difficulty-scores.json';
import rareChars from '../../data/rare-chars.json';
import baseline from '../../data/stage-5-baseline.json';
import { readSourceIdioms } from '../../scripts/source-idioms';
import type { SourceIdiom } from '../../scripts/source-idioms';
import { buildTiles, removalIndices } from '../game/tiles';
import { similarChars } from '../game/similar-chars';
import { variantChars } from '../game/variant-chars';
import { alternativeFormChars } from '../game/alternative-forms';

// 第 5 階段基準資料沒有可接受說法與難度分數，回歸測試補齊型別。
const legacy = <T extends { text: string }>(item: T) => ({ ...item, accepted: [item.text], difficulty: 0 });
let source: SourceIdiom[];
beforeAll(() => { source = readSourceIdioms(); }, 30_000);

describe('正式題庫', () => {
  it('手寫異體字表涵蓋 200 題的 800 個答案字及保留的舊題回歸用字', () => {
    const answer = idioms.flatMap(idiom => [...idiom.text]);
    expect(answer).toHaveLength(800);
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
        // 同字異序的說法已列入 accepted（2026-12-06 使用者改規則），其餘詞目（換字、增減字）仍不得拼出。
        if (letters.length === 4 && new Set(letters).size === 4 && !idiom.accepted.includes(row.text) && letters.every(char => chars.has(char))) {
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

  it('200 題編號連續，詞目與正文 ID 唯一，200 筆現行紀錄、22 筆授權替換及 150 筆新增齊全', () => {
    expect(idioms).toHaveLength(200);
    expect(idioms.map(item => item.id).sort((a, b) => Number(a) - Number(b))).toEqual(Array.from({ length: 200 }, (_, index) => String(index + 1).padStart(2, '0')));
    expect(candidates.groupingApproval).toBeTruthy();
    expect(candidates).not.toHaveProperty('levelOrder');
    expect(idioms.map(item => item.id)).toEqual(candidates.selected.map(item => item.id));
    expect(idioms.every(item => !('level' in item))).toBe(true);
    expect(new Set(idioms.map(item => item.text)).size).toBe(200);
    expect(new Set(idioms.map(item => item.entryId)).size).toBe(200);
    expect(candidates.candidates).toHaveLength(200);
    expect(candidates.additions.map(item => item.text)).toEqual(['破鏡重圓', '因噎廢食', '一丘之貉', '水落石出', '閉門造車', '過河拆橋', '開門見山', '杯盤狼藉', '呆若木雞', '斬草除根', '木已成舟', '漏網之魚', '疊床架屋', '勢如破竹', '入木三分', '門可羅雀', '歧路亡羊', '愛屋及烏', '自投羅網', '一葉知秋', '同舟共濟', '縱虎歸山', '口若懸河', '投筆從戎', '門庭若市', '空中樓閣', '蜀犬吠日', '安步當車', '飲水思源', '瓜熟蒂落', '沐猴而冠', '勞燕分飛', '害群之馬', '殃及池魚', '長袖善舞', '隔岸觀火', '同床異夢', '一盤散沙', '獨木難支', '粗茶淡飯', '細水長流', '雨後春筍', '枯木逢春', '網開一面', '如坐針氈', '碩果僅存', '臨淵羨魚', '力透紙背', '弱不禁風', '月下老人', '學富五車', '快馬加鞭', '衣錦還鄉', '金城湯池', '守株待兔', '亡羊補牢', '狐假虎威', '鶴立雞群', '刻舟求劍', '望梅止渴', '水滴石穿', '錦上添花', '打草驚蛇', '杯弓蛇影', '走馬看花', '老馬識途', '南轅北轍', '塞翁失馬', '螳臂當車', '狗尾續貂', '破釜沉舟', '臥薪嘗膽', '完璧歸趙', '買櫝還珠', '緣木求魚', '班門弄斧', '雞鳴狗盜', '車水馬龍', '偃旗息鼓', '乘風破浪', '拋磚引玉', '瓜田李下', '吳牛喘月', '袖手旁觀', '披星戴月', '海市蜃樓', '投桃報李', '高山流水', '懸崖勒馬', '狡兔三窟', '金蟬脫殼', '拖泥帶水', '劍拔弩張', '移花接木', '老蚌生珠', '羊質虎皮', '葉落歸根', '牛刀小試', '蛛絲馬跡', '盤根錯節', '馬耳東風', '出水芙蓉', '李代桃僵', '得魚忘筌', '結草銜環', '牝雞司晨', '鳥語花香', '一帆風順', '暮鼓晨鐘', '柳暗花明', '虎視眈眈', '人山人海', '威風凜凜', '蒸蒸日上', '搖搖欲墜', '栩栩如生', '百發百中', '面面相覷', '欣欣向榮', '非驢非馬', '戰戰兢兢', '亭亭玉立', '竊竊私語', '大腹便便', '步步為營', '屋下架屋', '井井有條', '風塵僕僕', '衣冠楚楚', '逃之夭夭', '水到渠成', '引狼入室', '調虎離山', '噤若寒蟬', '抱頭鼠竄', '世外桃源', '雀屏中選', '露出馬腳', '日月如梭', '人去樓空', '水泄不通', '背水一戰', '明珠暗投', '心花怒放', '九霄雲外', '望風披靡', '一衣帶水', '針鋒相對', '馬首是瞻', '風燭殘年']);
    expect(candidates.additions.every(item => item.approved)).toBe(true);
    expect(candidates.replacements).toHaveLength(22);
    expect(candidates.replacements.every(item => item.approved)).toBe(true);
    expect(candidates.replacementApproval).toBeTruthy();
    expect(candidates.candidates.every(item => item.isMainText)).toBe(true);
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
    for (const [field, value] of Object.entries(idiom)) {
      if (!['accepted', 'difficulty'].includes(field)) expect(String(value).trim().length, field).toBeGreaterThan(0);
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
    // 答案有重複字時，重複的字各占一塊字磚，所以不同字數 = 24 減去重複的字數。
    expect(new Set(tiles.map(tile => tile.char)).size).toBe(24 - (4 - new Set(idiom.text).size));
    expect(new Set(tiles.filter(tile => !tile.isAnswer).map(tile => tile.char)).size).toBe(20);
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

  it.each(idioms)('$id $text 的可接受說法恰為《成語典》全表（含非主條）同字集的四字詞目，主條寫法排第一', idiom => {
    const expected = [idiom.text, ...[...new Set(source.filter(row => row.text !== idiom.text && [...row.text].length === 4 && [...row.text].sort().join('') === [...idiom.text].sort().join('')).map(row => row.text))].sort()];
    expect(idiom.accepted).toEqual(expected);
  });

  it('生僻字表都出現在題庫答案中，且分數加成讓同分群縮小（最大同分不超過 5 題）', () => {
    const answerChars = new Set(idioms.flatMap(idiom => [...idiom.text]));
    for (const char of rareChars.chars) expect(answerChars.has(char), char).toBe(true);
    const counts = new Map<number, number>();
    for (const idiom of idioms) counts.set(idiom.difficulty, (counts.get(idiom.difficulty) ?? 0) + 1);
    expect(Math.max(...counts.values())).toBeLessThanOrEqual(5);
  });

  it('每題難度分數等於評分表加生僻字數與釋義長度的公式值，且 200 題都有評分', () => {
    expect(Object.keys(difficultyScores)).toHaveLength(200);
    for (const idiom of idioms) {
      const s = difficultyScores[idiom.id as keyof typeof difficultyScores];
      expect(s.text).toBe(idiom.text);
      const rare = Math.min(2, [...idiom.text].filter(char => rareChars.chars.includes(char)).length);
      const length = Math.round(Math.min(1, [...idiom.definition].length / 150) * 100) / 100;
      expect(idiom.difficulty, idiom.text).toBeCloseTo(2 * (4 - s.usage) + 2 * (4 - s.clarity) + s.trap + s.allusion + rare + length, 5);
    }
  });

  it('授權說明是官方原檔，姓名標示含實際版本', () => {
    const pdf = readFileSync('public/license/idioms-usage.pdf');
    expect(createHash('sha256').update(pdf).digest('hex')).toBe('ce154de2a9fb1eee4a591d2fa0d8cef2437f82e72d21fecdd5098d85d81ac8ad');
    expect(readFileSync('public/license/attribution.txt', 'utf8')).toBe('中華民國教育部（Ministry of Education, R.O.C.）。《成語典》（版本編號：dict_idioms_2020_20260929）網址：http://dict.idioms.moe.edu.tw/\n');
  });
});
