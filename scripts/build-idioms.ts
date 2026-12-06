import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { readSourceIdioms } from './source-idioms.ts';
import { acceptedOrders } from './check-anagrams.ts';

try {
  const manifest = JSON.parse(readFileSync('data/candidates.json', 'utf8'));
  if (manifest.replacements.some((item: { approved?: boolean }) => item.approved !== true) ||
      (manifest.replacements.length > 0 && !manifest.replacementApproval)) {
    throw new Error('名單有未確認的替換，不產生題庫。');
  }
  const additions: { id: string; text: string; approved?: boolean }[] = manifest.additions ?? [];
  const extra = manifest.selected.slice(50) as { id: string; text: string }[];
  if (extra.length !== additions.length || extra.some((item, index) => additions[index]?.id !== item.id || additions[index]?.text !== item.text || additions[index]?.approved !== true)) {
    throw new Error('第 50 題以後的新增題目須逐題有核可紀錄，且編號與詞目一致。');
  }
  if (manifest.version !== 'dict_idioms_2020_20260929') throw new Error('核對名單的資料版本不符。');
  const source = readSourceIdioms();
  const errors: string[] = [];
  // 2026-12-06 使用者改規則：同字異序說法不再排除，改為接受《成語典》內的所有說法。
  const scores: Record<string, { text: string; usage: number; clarity: number; trap: number; allusion: number }> = JSON.parse(readFileSync('data/difficulty-scores.json', 'utf8'));
  const difficulty = (id: string) => {
    const s = scores[id]!;
    return 2 * (4 - s.usage) + 2 * (4 - s.clarity) + s.trap + s.allusion;
  };
  const idioms = manifest.selected.map((item: { id: string; text: string; entryId: string }) => {
    const candidate = manifest.candidates.find((row: { list: string; text: string }) => row.list === 'primary' && row.text === item.text);
    const raw = source.find(row => row.sourceNumber === candidate?.sourceNumber);
    if (!raw || raw.text !== item.text || raw.category !== '主條成語' || candidate?.isMainText !== true || candidate.entryId !== item.entryId || candidate.sourceRow !== raw.sourceRow) {
      errors.push(`${item.id}：正文、詞目或 ID 核對不符`);
    }
    return { id: item.id, entryId: item.entryId, text: raw?.text ?? '', zhuyin: raw?.zhuyin ?? '', definition: raw?.definition ?? '', sourceUrl: `https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=${item.entryId}`, image: `images/${item.id}.webp`, accepted: acceptedOrders(raw?.text ?? '', source), difficulty: scores[item.id] ? difficulty(item.id) : 0 };
  });
  if (idioms.length < 50) errors.push('題數少於 50');
  for (const item of idioms as { id: string; text: string }[]) {
    const s = scores[item.id];
    if (!s || s.text !== item.text || ![s.usage, s.clarity].every(v => Number.isInteger(v) && v >= 1 && v <= 3) || !Number.isInteger(s.trap) || s.trap < 0 || s.trap > 3 || !Number.isInteger(s.allusion) || s.allusion < 0 || s.allusion > 2) errors.push(`${item.id}：難度評分缺漏或不符`);
  }
  if (Object.keys(scores).length !== idioms.length) errors.push('難度評分筆數與題庫不符');
  const levelOrder: string[] = manifest.levelOrder ?? [];
  if (!manifest.levelOrderApproval) errors.push('關卡順序缺少核可紀錄');
  if (levelOrder.length !== idioms.length || new Set(levelOrder).size !== levelOrder.length || levelOrder.some(id => !idioms.some((item: { id: string }) => item.id === id))) {
    errors.push('關卡順序須恰好列出每個題目編號一次');
  }
  for (const field of ['id', 'text', 'entryId'] as const) {
    if (new Set(idioms.map((item: Record<string, string>) => item[field])).size !== idioms.length) errors.push(`${field} 重複或筆數不符`);
  }
  idioms.forEach((item: Record<string, string>, index: number) => {
    if (item.id !== String(index + 1).padStart(2, '0')) errors.push(`${item.id}：關卡編號不符`);
    if ([...item.text!].length !== 4) errors.push(`${item.id}：不是四字成語`);
    for (const [field, value] of Object.entries(item)) {
      if (field === 'accepted') {
        const list = value as unknown as string[];
        if (!Array.isArray(list) || list[0] !== item.text || new Set(list).size !== list.length || list.some(entry => [...entry].length !== 4)) errors.push(`${item.id}：可接受說法清單不符`);
      } else if (field === 'difficulty') {
        if (!Number.isInteger(value) || (value as unknown as number) < 4) errors.push(`${item.id}：難度分數不符`);
      } else if (typeof value !== 'string' || value.trim().length === 0) errors.push(`${item.id}：${field} 為空`);
    }
    const url = new URL(item.sourceUrl!);
    if (url.hostname !== 'dict.idioms.moe.edu.tw' || url.searchParams.get('ID') !== item.entryId) errors.push(`${item.id}：來源網址不符`);
    const raw = source.find(row => row.text === item.text);
    if (!raw || item.text !== raw.text || item.zhuyin !== raw.zhuyin || item.definition !== raw.definition) errors.push(`${item.id}：原文逐字比對不符`);
  });
  if (errors.length) throw new Error(errors.join('\n'));
  // id 是題目的永久編號；關卡編號 level 依核可順序的位置決定。
  const ordered = levelOrder.map((id, index) => ({ ...idioms.find((item: { id: string }) => item.id === id), level: index + 1 }));
  const output = 'src/data/idioms.json';
  if (existsSync(output)) {
    if (!process.argv.includes('--write')) throw new Error('正式題庫已存在；確認已授權覆寫後，使用 --write。');
  }
  mkdirSync('src/data', { recursive: true });
  writeFileSync(output, JSON.stringify(ordered, null, 2) + '\n', 'utf8');
  console.log(`產生 ${ordered.length} 題（依關卡順序）；正文、編號、唯一性、四字、原文、來源網址與非空欄位檢查全部通過。`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
