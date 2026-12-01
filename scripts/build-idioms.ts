import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { readSourceIdioms } from './source-idioms.ts';

try {
  const manifest = JSON.parse(readFileSync('data/candidates.json', 'utf8'));
  if (manifest.replacements.length !== 0) throw new Error('名單有替換，須先取得使用者確認，不產生題庫。');
  if (manifest.version !== 'dict_idioms_2020_20260929') throw new Error('核對名單的資料版本不符。');
  const source = readSourceIdioms();
  const errors: string[] = [];
  const idioms = manifest.selected.map((item: { id: string; text: string; entryId: string }) => {
    const candidate = manifest.candidates.find((row: { list: string; text: string }) => row.list === 'primary' && row.text === item.text);
    const raw = source.find(row => row.sourceNumber === candidate?.sourceNumber);
    if (!raw || raw.text !== item.text || raw.category !== '主條成語' || candidate?.isMainText !== true || candidate.entryId !== item.entryId || candidate.sourceRow !== raw.sourceRow) {
      errors.push(`${item.id}：正文、詞目或 ID 核對不符`);
    }
    return { id: item.id, entryId: item.entryId, text: raw?.text ?? '', zhuyin: raw?.zhuyin ?? '', definition: raw?.definition ?? '', sourceUrl: `https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=${item.entryId}`, image: `images/${item.id}.webp` };
  });
  if (idioms.length !== 50) errors.push('題數不是 50');
  for (const field of ['id', 'text', 'entryId'] as const) {
    if (new Set(idioms.map((item: Record<string, string>) => item[field])).size !== 50) errors.push(`${field} 重複或筆數不符`);
  }
  idioms.forEach((item: Record<string, string>, index: number) => {
    if (item.id !== String(index + 1).padStart(2, '0')) errors.push(`${item.id}：關卡編號不符`);
    if ([...item.text!].length !== 4) errors.push(`${item.id}：不是四字成語`);
    for (const [field, value] of Object.entries(item)) {
      if (typeof value !== 'string' || value.trim().length === 0) errors.push(`${item.id}：${field} 為空`);
    }
    const url = new URL(item.sourceUrl!);
    if (url.hostname !== 'dict.idioms.moe.edu.tw' || url.searchParams.get('ID') !== item.entryId) errors.push(`${item.id}：來源網址不符`);
    const raw = source.find(row => row.text === item.text);
    if (!raw || item.text !== raw.text || item.zhuyin !== raw.zhuyin || item.definition !== raw.definition) errors.push(`${item.id}：原文逐字比對不符`);
  });
  if (errors.length) throw new Error(errors.join('\n'));
  const output = 'src/data/idioms.json';
  if (existsSync(output)) {
    const tracked = spawnSync('git', ['ls-files', '--error-unmatch', output], { encoding: 'utf8' });
    if (tracked.status !== 0) throw new Error('正式題庫已存在但未追蹤，停止以免覆寫。');
  }
  mkdirSync('src/data', { recursive: true });
  writeFileSync(output, JSON.stringify(idioms, null, 2) + '\n', 'utf8');
  console.log('產生 50 題；正文、編號、唯一性、四字、原文、來源網址與非空欄位檢查全部通過。');
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
