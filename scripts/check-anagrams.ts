import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { readSourceIdioms } from './source-idioms.ts';

// 逐字排序保留字數與重複次數；不轉換簡繁或異體字。
export function sameCharsDifferentOrder(text: string, other: string): boolean {
  return text !== other && [...text].length === 4 && [...other].length === 4
    && [...text].sort().join('') === [...other].sort().join('');
}

// 玩家排出的順序只要在《成語典》全表（含非主條）有同字集的四字詞目即算答對；主條寫法排第一。
export function acceptedOrders(text: string, source: readonly { text: string }[]): string[] {
  return [text, ...[...new Set(source.filter(row => sameCharsDifferentOrder(text, row.text)).map(row => row.text))].sort()];
}

export function findAnagrams(selected: readonly { text: string }[], source: readonly { text: string }[]) {
  return selected.flatMap(item => source
    .filter(row => sameCharsDifferentOrder(item.text, row.text))
    .map(row => ({ text: item.text, alternative: row.text })));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!existsSync('data/raw/dict_idioms_2020_20260929.xlsx')) {
    console.warn('略過：缺少 data/raw/dict_idioms_2020_20260929.xlsx；未驗證同字異序，不代表通過。');
    process.exitCode = 2;
  } else {
    const idioms = process.argv.includes('--candidates')
      ? JSON.parse(readFileSync('data/candidates.json', 'utf8')).selected
      : JSON.parse(readFileSync('src/data/idioms.json', 'utf8'));
    const source = readSourceIdioms();
    const matches = findAnagrams(idioms, source);
    console.log(`讀取 ${source.length} 筆原始詞目；檢查 ${idioms.length} 題；同字異序 ${matches.length} 個。`);
    for (const match of matches) console.error(`${match.text}：${match.alternative}`);
    if (matches.length) process.exitCode = 1;
  }
}
