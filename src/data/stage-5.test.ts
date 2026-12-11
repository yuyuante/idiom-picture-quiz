import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import sharp from 'sharp';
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

// 題目依關卡順序排列，id 才是永久編號；基準比較一律用 id，並略過階段後才新增的 accepted、difficulty 欄位。
const byId = [...idioms].sort((a, b) => Number(a.id) - Number(b.id));
const strip = ({ accepted: _accepted, difficulty: _difficulty, ...rest }: (typeof idioms)[number]) => rest;

describe('第 5 階段變更邊界', () => {
  it('恰有指定的 22 題原位替換，其餘 28 題所有欄位逐字不變', () => {
    expect(baseline.idioms).toHaveLength(50);
    expect(byId.slice(50).map(item => item.text)).toEqual(['破鏡重圓', '因噎廢食', '一丘之貉', '水落石出', '閉門造車', '過河拆橋', '開門見山', '杯盤狼藉', '呆若木雞', '斬草除根', '木已成舟', '漏網之魚', '疊床架屋', '勢如破竹', '入木三分', '門可羅雀', '歧路亡羊', '愛屋及烏', '自投羅網', '一葉知秋', '同舟共濟', '縱虎歸山', '口若懸河', '投筆從戎', '門庭若市', '空中樓閣', '蜀犬吠日', '安步當車', '飲水思源', '瓜熟蒂落', '沐猴而冠', '勞燕分飛', '害群之馬', '殃及池魚', '長袖善舞', '隔岸觀火', '同床異夢', '一盤散沙', '獨木難支', '粗茶淡飯', '細水長流', '雨後春筍', '枯木逢春', '網開一面', '如坐針氈', '碩果僅存', '臨淵羨魚', '力透紙背', '弱不禁風', '月下老人', '學富五車', '快馬加鞭', '衣錦還鄉', '金城湯池', '守株待兔', '亡羊補牢', '狐假虎威', '鶴立雞群', '刻舟求劍', '望梅止渴', '水滴石穿', '錦上添花', '打草驚蛇', '杯弓蛇影', '走馬看花', '老馬識途', '南轅北轍', '塞翁失馬', '螳臂當車', '狗尾續貂', '破釜沉舟', '臥薪嘗膽', '完璧歸趙', '買櫝還珠', '緣木求魚', '班門弄斧', '雞鳴狗盜', '車水馬龍', '偃旗息鼓', '乘風破浪', '拋磚引玉', '瓜田李下', '吳牛喘月', '袖手旁觀', '披星戴月', '海市蜃樓', '投桃報李', '高山流水', '懸崖勒馬', '狡兔三窟', '金蟬脫殼', '拖泥帶水', '劍拔弩張', '移花接木', '老蚌生珠', '羊質虎皮', '葉落歸根', '牛刀小試', '蛛絲馬跡', '盤根錯節', '馬耳東風', '出水芙蓉', '李代桃僵', '得魚忘筌', '結草銜環', '牝雞司晨', '鳥語花香', '一帆風順', '暮鼓晨鐘', '柳暗花明', '虎視眈眈', '人山人海', '威風凜凜', '蒸蒸日上', '搖搖欲墜', '栩栩如生', '百發百中', '面面相覷', '欣欣向榮', '非驢非馬', '戰戰兢兢', '亭亭玉立', '竊竊私語', '大腹便便', '步步為營', '屋下架屋', '井井有條', '風塵僕僕', '衣冠楚楚', '逃之夭夭', '水到渠成', '引狼入室', '調虎離山', '噤若寒蟬', '抱頭鼠竄', '世外桃源', '雀屏中選', '露出馬腳', '日月如梭', '人去樓空', '水泄不通', '背水一戰', '明珠暗投', '心花怒放', '九霄雲外', '望風披靡', '一衣帶水', '針鋒相對', '馬首是瞻', '風燭殘年']);
    expect(Object.keys(replacements)).toHaveLength(22);
    expect(candidates.replacements.map(row => row.id)).toEqual(Object.keys(replacements).sort());
    const changed = byId.slice(0, 50).filter((item, index) => JSON.stringify(strip(item)) !== JSON.stringify(baseline.idioms[index]));
    expect(changed.map(item => item.id)).toEqual(Object.keys(replacements).sort());
    const unchanged = byId.slice(0, 50).filter(item => !(item.id in replacements));
    expect(unchanged).toHaveLength(28);
    for (const item of unchanged) expect(strip(item)).toEqual(baseline.idioms.find(old => old.id === item.id));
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

  const replaced = Object.keys(replacements);
  // 07、24、38 文字未變，但圖片因現代或西式元素於 2026-12-05 重生；15 同樣文字未變，於 2026-12-11 重生（第 18 階段）。基準圖片比對改為排除這 4 題。
  const regenerated = ['07', '24', '38', '15'];
  const rebuilt = [...replaced, ...regenerated];
  const baseIds = Array.from({ length: 50 }, (_, index) => String(index + 1).padStart(2, '0'));
  const allIds = [...baseIds, ...Array.from({ length: 150 }, (_, index) => String(index + 51))];
  const selection = JSON.parse(readFileSync('raw-images/selection.json', 'utf8')) as Record<string, string>;
  const sha = (path: string) => createHash('sha256').update(readFileSync(path)).digest('hex');

  it('未替換也未重生的 24 題 public 圖片與階段前逐位元組相同', () => {
    const publicEntries = Object.entries(baseline.hashes).filter(([p]) => p.startsWith('public/images/'));
    expect(publicEntries.map(([p]) => p).sort()).toEqual(baseIds.map(id => `public/images/${id}.webp`));
    expect(publicEntries.filter(([p]) => !rebuilt.includes(p.slice('public/images/'.length, -'.webp'.length)))).toHaveLength(24);
    for (const [path, hash] of publicEntries) {
      const id = path.slice('public/images/'.length, -'.webp'.length);
      if (rebuilt.includes(id)) continue;
      expect(sha(path), path).toBe(hash);
    }
  });

  it('替換的 22 題 public 圖片已更換為新圖', () => {
    expect(replaced).toHaveLength(22);
    for (const id of rebuilt) expect(sha(`public/images/${id}.webp`), id).not.toBe((baseline.hashes as Record<string, string>)[`public/images/${id}.webp`]);
  });

  it('未替換題的 raw 圖片與階段前逐位元組相同；替換題的新 a、b 原圖都存在', () => {
    const rawEntries = Object.entries(baseline.hashes).filter(([p]) => p.startsWith('raw-images/') && p.endsWith('.png'));
    const protectedRaw = rawEntries.filter(([p]) => !rebuilt.includes(p.slice('raw-images/'.length, 'raw-images/'.length + 2)));
    expect(protectedRaw).toHaveLength(49);
    for (const [path, hash] of protectedRaw) {
      expect(existsSync(path), `原圖缺少：${path}`).toBe(true);
      expect(sha(path), path).toBe(hash);
    }
    for (const id of rebuilt) for (const side of ['a', 'b']) expect(existsSync(`raw-images/${id}-${side}.png`), `${id}-${side}`).toBe(true);
    // 重生題的 a、b 兩張都必須與階段前不同，不能把舊圖換回其中一張。
    for (const id of regenerated) for (const side of ['a', 'b']) {
      const key = `raw-images/${id}-${side}.png`;
      expect(sha(key), key).not.toBe((baseline.hashes as Record<string, string>)[key]);
    }
  });

  it('selection 恰有 01 至 200 的鍵，未替換題選的圖在受保護的基準內，替換題選新圖', () => {
    expect(Object.keys(selection).sort((a, b) => Number(a) - Number(b))).toEqual(allIds);
    for (const id of allIds) {
      // 55 閉門造車選用 55-b 右格裁切出的 55-c（使用者 2026-12-05 指定）；其餘新題只能選 a 或 b。
      if (Number(id) > 50) { expect(selection[id], id).toMatch(id === '55' ? /^c$/ : /^[ab]$/); expect(existsSync(`raw-images/${id}-${selection[id]}.png`), id).toBe(true); continue; }
      const letter = selection[id];
      expect(letter, id).toMatch(/^[ab]$/);
      expect(existsSync(`raw-images/${id}-${letter}.png`), `${id}-${letter}`).toBe(true);
      const key = `raw-images/${id}-${letter}.png`;
      if (rebuilt.includes(id)) expect(sha(key), id).not.toBe((baseline.hashes as Record<string, string>)[key]);
      else expect(sha(key), id).toBe((baseline.hashes as Record<string, string>)[key]);
    }
  });

  it('200 張 public 圖片都是所選原圖的轉檔結果（512 見方，品質 80 至 50 之一）', async () => {
    for (const id of allIds) {
      const actual = sha(`public/images/${id}.webp`);
      let matched = false;
      for (let quality = 80; quality >= 50 && !matched; quality -= 10) {
        const data = await sharp(`raw-images/${id}-${selection[id]}.png`).resize(512, 512).webp({ quality }).toBuffer();
        matched = createHash('sha256').update(data).digest('hex') === actual;
      }
      expect(matched, id).toBe(true);
    }
  }, 60_000);

  it('審查回歸：第 03 題不出現「栘」，第 21 題不出現「摩」', async () => {
    const { buildTiles } = await import('../game/tiles');
    const catalog = JSON.parse(readFileSync('src/data/idioms.json', 'utf8'));
    for (const [id, char] of [['03', '栘'], ['21', '摩']]) {
      const tiles = buildTiles(catalog.find((item: { id: string }) => item.id === id), catalog);
      expect(tiles.map(tile => tile.char), id).not.toContain(char);
    }
  });
});
