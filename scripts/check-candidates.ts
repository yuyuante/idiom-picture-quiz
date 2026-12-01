import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

// 只核對與記錄名單，不產生正式題庫。任何 HTTP 錯誤立即停止，不重試。
const output = 'data/candidates.json';
if (existsSync(output)) throw new Error('核對結果已存在，停止以免覆寫未追蹤檔案。');
// PowerShell 5.1 預設以 ANSI 讀取無 BOM 腳本，明確指定 UTF-8 後載入。
const parsed = spawnSync('powershell.exe', ['-NoProfile', '-Command', "& ([scriptblock]::Create([IO.File]::ReadAllText((Join-Path (Get-Location) 'scripts/read-idioms.ps1'), [Text.Encoding]::UTF8)))"], { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 });
if (parsed.status !== 0) throw new Error(parsed.stderr || `讀取失敗：${parsed.status}`);
const records = JSON.parse(parsed.stdout) as { sourceNumber: string; sourceRow: number; text: string; category: string }[];
const plan = readFileSync('PLAN.md', 'utf8').split('## 9. 題目名單')[1]!.split('## 10.')[0]!;
const primary = [...plan.matchAll(/^\| \d[^|]+\| ([^|]+)\|/gm)].flatMap(match => match[1]!.trim().split('、'));
const reserve = plan.split('遞補名單（依序使用）：')[1]!.split('。')[0]!.trim().split('、');
if (primary.length !== 50 || reserve.length !== 6) throw new Error('計畫名單筆數不符。');
const candidates = [];
for (const [index, text] of [...primary, ...reserve].entries()) {
  const matches = records.filter(record => record.text === text);
  if (matches.length !== 1) throw new Error(`${text}：原始資料精確匹配 ${matches.length} 筆，需人工決定。`);
  const raw = matches[0]!;
  const searchUrl = `https://dict.idioms.moe.edu.tw/idiomList.jsp?idiom=${encodeURIComponent(text)}&qTp=1`;
  const response = await fetch(searchUrl);
  if (!response.ok) throw new Error(`${text}：HTTP ${response.status}，停止且不重試。`);
  const html = await response.text();
  const links = [...html.matchAll(/href=['"]idiomView\.jsp\?ID=(-?\d+)[^'"]*['"][^>]*>([\s\S]*?)<\/a>/g)]
    .filter(match => match[2]!.replace(/<[^>]*>/g, '') === text);
  const ids = [...new Set(links.map(match => match[1]!))];
  if (ids.length > 1) throw new Error(`${text}：多個正文 ID，需人工決定。`);
  const isMainText = ids.length === 1 && raw.category === '主條成語';
  candidates.push({ list: index < 50 ? 'primary' : 'reserve', order: index < 50 ? index + 1 : index - 49, text, isMainText, entryId: ids[0] ?? null, sourceNumber: raw.sourceNumber, sourceRow: raw.sourceRow, sourceCategory: raw.category, searchUrl });
  console.log(`${index + 1}/56 ${text}：${isMainText ? '正文' : '非正文'}，ID=${ids[0] ?? '無'}`);
}
let nextReserve = 0;
const replacements = [];
const selected = candidates.slice(0, 50).map(candidate => {
  if (candidate.isMainText) return { id: String(candidate.order).padStart(2, '0'), text: candidate.text, entryId: candidate.entryId };
  const reserves = candidates.slice(50);
  while (nextReserve < reserves.length && !reserves[nextReserve]!.isMainText) nextReserve++;
  const replacement = reserves[nextReserve++];
  if (!replacement) throw new Error('遞補用完仍不足 50 題正文，停止。');
  replacements.push({ id: String(candidate.order).padStart(2, '0'), original: candidate.text, replacement: replacement.text });
  return { id: String(candidate.order).padStart(2, '0'), text: replacement.text, entryId: replacement.entryId };
});
writeFileSync(output, JSON.stringify({ status: '待審查', version: 'dict_idioms_2020_20260929', checkedOn: '2026-12-01', candidates, replacements, selected }, null, 2) + '\n', { flag: 'wx' });
console.log(`核對 ${candidates.length} 筆；替換 ${replacements.length} 題；選定 ${selected.length} 題。`);
