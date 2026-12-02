import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { readSourceIdioms } from './source-idioms.ts';
import { findAnagrams } from './check-anagrams.ts';

// 只核對與記錄名單，不產生正式題庫。任何 HTTP 錯誤立即停止，不重試。
const output = 'data/candidates.json';
if (process.argv.includes('--verify')) {
  const manifest = JSON.parse(readFileSync(output, 'utf8'));
  const source = readSourceIdioms();
  if (manifest.version !== 'dict_idioms_2020_20260929') throw new Error('資料版本不符。');
  if (manifest.selected.length !== 50) throw new Error('選定題數不是 50。');
  for (const item of manifest.selected) {
    const checked = manifest.candidates.filter((row: { list: string; text: string }) => row.list === 'primary' && row.text === item.text);
    const raw = source.filter(row => row.text === item.text);
    if (checked.length !== 1 || raw.length !== 1 || raw[0]!.category !== '主條成語' ||
        checked[0].isMainText !== true || checked[0].entryId !== item.entryId ||
        checked[0].sourceNumber !== raw[0]!.sourceNumber || checked[0].sourceRow !== raw[0]!.sourceRow ||
        checked[0].order !== Number(item.id)) throw new Error(`${item.text}：核對紀錄不符。`);
  }
  for (const item of manifest.replacements) {
    const selected = manifest.selected.find((row: { id: string }) => row.id === item.id);
    const checked = manifest.candidates.find((row: { text: string }) => row.text === item.replacement);
    if (!manifest.replacementApproval || item.approved !== true || selected?.text !== item.replacement ||
        checked?.verifiedUrl !== `https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=${selected.entryId}`) {
      throw new Error(`${item.id}：替換授權或網站 ID 核對紀錄缺漏。`);
    }
  }
  if (findAnagrams(manifest.selected, source).length) throw new Error('仍含同字異序說法。');
  console.log(`離線核對 ${manifest.selected.length} 題與 ${manifest.replacements.length} 筆已授權替換通過；保留網站 ID 核對紀錄，本次未重新連線網站。`);
  process.exit(0);
}
if (existsSync(output)) throw new Error('核對結果已存在，停止以免覆寫未追蹤檔案。');
// PowerShell 5.1 預設以 ANSI 讀取無 BOM 腳本，明確指定 UTF-8 後載入。
const parsed = spawnSync('powershell.exe', ['-NoProfile', '-Command', "& ([scriptblock]::Create([IO.File]::ReadAllText((Join-Path (Get-Location) 'scripts/read-idioms.ps1'), [Text.Encoding]::UTF8)))"], { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 });
if (parsed.status !== 0) throw new Error(parsed.stderr || `讀取失敗：${parsed.status}`);
const records = JSON.parse(parsed.stdout) as { sourceNumber: string; sourceRow: number; text: string; category: string }[];
const plan = readFileSync('PLAN.md', 'utf8').split('## 9. 題目名單')[1]!.split('## 10.')[0]!;
const primary = [...plan.matchAll(/^\| \d[^|]+\| ([^|]+)\|/gm)].flatMap(match => match[1]!.trim().split('、'));
const reserve = plan.split('遞補名單（依序使用）：')[1]!.split('。')[0]!.trim().split('、');
if (primary.length !== 50 || reserve.length === 0) throw new Error('計畫名單筆數不符。');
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
  console.log(`${index + 1}/${primary.length + reserve.length} ${text}：${isMainText ? '正文' : '非正文'}，ID=${ids[0] ?? '無'}`);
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
