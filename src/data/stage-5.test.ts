import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import baseline from '../../data/stage-5-baseline.json';
import candidates from '../../data/candidates.json';
import idioms from './idioms.json';

const replacements = {
  '03': '愚公移山', '05': '夜郎自大', '06': '魚目混珠', '10': '投鼠忌器',
  '11': '揠苗助長', '13': '濫竽充數', '16': '精衛填海', '18': '按圖索驥',
  '19': '三人成虎', '21': '磨杵成針', '31': '螳螂捕蟬', '34': '虎頭蛇尾',
  '39': '毛遂自薦', '40': '草木皆兵', '43': '如虎添翼', '45': '聞雞起舞',
  '25': '作繭自縛', '28': '請君入甕', '35': '吹毛求疵', '36': '守口如瓶',
  '47': '臨渴掘井', '48': '張冠李戴',
};

describe('第 5 階段變更邊界', () => {
  it('恰有指定的 22 題原位替換，其餘 28 題所有欄位逐字不變', () => {
    expect(baseline.idioms).toHaveLength(50);
    expect(Object.keys(replacements)).toHaveLength(22);
    expect(candidates.replacements.map(row => row.id)).toEqual(Object.keys(replacements).sort());
    const changed = idioms.filter((item, index) => JSON.stringify(item) !== JSON.stringify(baseline.idioms[index]));
    expect(changed.map(item => item.id)).toEqual(Object.keys(replacements).sort());
    const unchanged = idioms.filter(item => !(item.id in replacements));
    expect(unchanged).toHaveLength(28);
    for (const item of unchanged) expect(item).toEqual(baseline.idioms.find(old => old.id === item.id));
    for (const [id, text] of Object.entries(replacements)) {
      const item = idioms.find(row => row.id === id)!;
      expect(item.text).toBe(text);
      expect(item.image).toBe(baseline.idioms.find(old => old.id === id)!.image);
      const record = candidates.replacements.find(row => row.id === id)!;
      expect(record.original).toBe(baseline.idioms.find(old => old.id === id)!.text);
      expect(record.replacement).toBe(text);
      expect(record.approved).toBe(true);
    }
  });

  it('22 題提示詞、摘要表與現行詞目一致，沿用固定風格及無文字限制', () => {
    const prompts = readFileSync('prompts/image-prompts.md', 'utf8');
    const prefix = 'Flat vector illustration, square 1:1, simple shapes, soft pastel palette, white background, no text, no letters, no numbers, no Chinese characters, no signs, no captions.';
    for (const [id, text] of Object.entries(replacements)) {
      expect(prompts).toContain(`| ${id} | ${text} |`);
      const section = prompts.split(`## ${id} ${text}\n`)[1]?.split('\n## ')[0];
      expect(section).toBeDefined();
      expect(section).toContain('構圖說明：');
      expect(section).toContain(prefix);
      expect(section).toContain('No modern clothing or Western elements.');
      expect(section).toContain('No written marks, signage, calligraphy, seals, or watermarks on any surface.');
    }
    const urn = prompts.split('## 28 請君入甕\n')[1]?.split('\n## ')[0];
    expect(urn).toContain('No blood, wounds, burns, torture, or physical contact.');
    expect(prompts).not.toContain('### 31 南轅北轍（v2）');
    expect(prompts).not.toContain('### 43 完璧歸趙（v2）');
    expect(prompts).toContain('### 50 東施效顰（v2）');
  });

  it('selection.json 與 50 張 public 圖片逐位元組不變', () => {
    const files = Object.entries(baseline.hashes).filter(([path]) => path === 'raw-images/selection.json' || path.startsWith('public/images/'));
    expect(files).toHaveLength(51);
    for (const [path, hash] of files) expect(createHash('sha256').update(readFileSync(path)).digest('hex'), path).toBe(hash);
  });

  it('本機既有 raw 圖片逐位元組不變；未提供的原圖明確列出', () => {
    const files = Object.entries(baseline.hashes).filter(([path]) => path.startsWith('raw-images/') && path.endsWith('.png'));
    expect(files).toHaveLength(105);
    for (const [path, hash] of files) {
      if (!existsSync(path)) throw new Error(`原圖缺少：${path}，無法證明保留狀態。`);
      expect(createHash('sha256').update(readFileSync(path)).digest('hex'), path).toBe(hash);
    }
  });
});
