import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildImages, validateSelection } from './build-images';

let root: string;
let raw: string;
let selection: Record<string, unknown>;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'idiom-images-'));
  raw = join(root, 'raw-images');
  mkdirSync(raw);
  selection = Object.fromEntries(Array.from({ length: 195 }, (_, index) => {
    const id = String(index + 1).padStart(2, '0');
    // 選圖檢查只確認一般檔案存在，不解析圖片內容。
    writeFileSync(join(raw, `${id}-a.png`), '');
    return [id, 'a'];
  }));
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('選圖檢查', () => {
  it('接受齊全的 195 個鍵及已存在的後續候選字母', () => {
    selection['195'] = 'c';
    writeFileSync(join(raw, '195-c.png'), '');
    const selected = validateSelection(selection, raw);
    expect(selected).toHaveLength(195);
    expect(selected[194]).toEqual({ id: '195', input: join(raw, '195-c.png') });
  });

  it('列出所有缺少的鍵', () => {
    delete selection['01'];
    delete selection['195'];
    expect(() => validateSelection(selection, raw)).toThrow('01：缺少選圖鍵\n195：缺少選圖鍵');
  });

  it('拒絕 redo 並列出題號', () => {
    selection['03'] = 'redo';
    expect(() => validateSelection(selection, raw)).toThrow('03：選圖為 redo');
  });

  it.each(['A', 'ab', '../a', '', 1, null])('拒絕無效字母 %j', letter => {
    selection['04'] = letter;
    expect(() => validateSelection(selection, raw)).toThrow('04：無效字母');
  });

  it('拒絕不存在的候選檔', () => {
    selection['05'] = 'b';
    expect(() => validateSelection(selection, raw)).toThrow(`05：候選檔不存在或不是檔案：${join(raw, '05-b.png')}`);
  });

  it('拒絕以目錄充當候選檔', () => {
    selection['06'] = 'b';
    mkdirSync(join(raw, '06-b.png'));
    expect(() => validateSelection(selection, raw)).toThrow('06：候選檔不存在或不是檔案');
  });

  it.each([null, [], 'a'])('拒絕非物件根值 %j', value => {
    expect(() => validateSelection(value, raw)).toThrow('selection.json 必須是物件');
  });

  it('拒絕多餘的題號', () => {
    selection['196'] = 'a';
    expect(() => validateSelection(selection, raw)).toThrow('196：多餘的題號');
  });

  it('檢查失敗時不建立輸出目錄', async () => {
    delete selection['195'];
    writeFileSync(join(raw, 'selection.json'), JSON.stringify(selection));
    await expect(buildImages(root)).rejects.toThrow('195：缺少選圖鍵');
    expect(existsSync(join(root, 'public'))).toBe(false);
  });

  it.each(['缺鍵', 'redo', '無效字母', '候選檔不存在'])('%s 的命令列退出碼非零，且不改動既有輸出', problem => {
    if (problem === '缺鍵') delete selection['71'];
    if (problem === 'redo') selection['71'] = 'redo';
    if (problem === '無效字母') selection['71'] = '../a';
    if (problem === '候選檔不存在') selection['71'] = 'b';
    writeFileSync(join(raw, 'selection.json'), JSON.stringify(selection));
    const output = join(root, 'public/images');
    mkdirSync(output, { recursive: true });
    writeFileSync(join(output, '01.webp'), '既有輸出');
    const result = spawnSync(process.execPath, [fileURLToPath(new URL('./build-images.ts', import.meta.url))], {
      cwd: root, encoding: 'utf8',
    });
    expect(result.error).toBeUndefined();
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('71：');
    expect(result.stdout).toBe('');
    expect(readFileSync(join(output, '01.webp'), 'utf8')).toBe('既有輸出');
    expect(existsSync(join(output, '02.webp'))).toBe(false);
  });
});
