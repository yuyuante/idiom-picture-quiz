import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

export interface SourceIdiom {
  sourceNumber: string;
  sourceRow: number;
  text: string;
  zhuyin: string;
  definition: string;
  category: string;
}

export function readSourceIdioms(): SourceIdiom[] {
  const bytes = readFileSync('data/raw/dict_idioms_2020_20260929.xlsx');
  const hash = createHash('sha256').update(bytes).digest('hex');
  if (hash !== 'fa4395e9a94288b1f21266d3a5121b6c4d6709f22edb8e0f99bdf04df8d26f83') {
    throw new Error('原始資料 SHA-256 不符，停止。');
  }
  const result = spawnSync('powershell.exe', ['-NoProfile', '-Command', "& ([scriptblock]::Create([IO.File]::ReadAllText((Join-Path (Get-Location) 'scripts/read-idioms.ps1'), [Text.Encoding]::UTF8)))"], { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 });
  if (result.status !== 0) throw new Error(result.stderr || `讀取資料失敗，退出碼 ${result.status}`);
  return JSON.parse(result.stdout) as SourceIdiom[];
}
