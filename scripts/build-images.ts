import { statSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

export const MAX_BYTES = 81_920;
const ids = Array.from({ length: 160 }, (_, index) => String(index + 1).padStart(2, '0'));

export function validateSelection(selection: unknown, rawDirectory: string): { id: string; input: string }[] {
  if (selection === null || typeof selection !== 'object' || Array.isArray(selection)) {
    throw new Error('selection.json 必須是物件。');
  }
  const values = selection as Record<string, unknown>;
  const errors: string[] = [];
  const selected: { id: string; input: string }[] = [];
  for (const key of Object.keys(values)) {
    if (!ids.includes(key)) errors.push(`${key}：多餘的題號`);
  }
  for (const id of ids) {
    if (!Object.hasOwn(values, id)) {
      errors.push(`${id}：缺少選圖鍵`);
      continue;
    }
    const letter = values[id];
    if (letter === 'redo') {
      errors.push(`${id}：選圖為 redo，等待使用者決定重生`);
      continue;
    }
    if (typeof letter !== 'string' || !/^[a-z]$/.test(letter)) {
      errors.push(`${id}：無效字母，必須是 a 到 z 的單一小寫字母`);
      continue;
    }
    const input = join(rawDirectory, `${id}-${letter}.png`);
    try {
      if (!statSync(input).isFile()) throw new Error('不是檔案');
      selected.push({ id, input });
    } catch {
      errors.push(`${id}：候選檔不存在或不是檔案：${input}`);
    }
  }
  if (errors.length) throw new Error(errors.join('\n'));
  return selected;
}

export async function buildImages(root = process.cwd()): Promise<void> {
  const selected = validateSelection(
    JSON.parse(readFileSync(join(root, 'raw-images/selection.json'), 'utf8')),
    join(root, 'raw-images'),
  );
  const outputDirectory = join(root, 'public/images');
  // 全部壓縮成功後才寫檔，避免檢查失敗或超限時留下部分新圖片。
  const outputs: { id: string; data: Buffer; quality: number }[] = [];
  const errors: string[] = [];
  for (const { id, input } of selected) {
    let data: Buffer = Buffer.alloc(0);
    let quality = 80;
    for (quality = 80; quality >= 50; quality -= 10) {
      data = await sharp(input).resize(512, 512).webp({ quality }).toBuffer();
      if (data.length <= MAX_BYTES) break;
    }
    if (data.length > MAX_BYTES) {
      errors.push(`${id}：品質 50 仍為 ${data.length} 位元組，超過 ${MAX_BYTES}；請使用者決定是否重生`);
    } else {
      outputs.push({ id, data, quality });
    }
  }
  if (errors.length) throw new Error(errors.join('\n'));
  mkdirSync(outputDirectory, { recursive: true });
  for (const { id, data, quality } of outputs) {
    writeFileSync(join(outputDirectory, `${id}.webp`), data);
    console.log(`${id}.webp：${data.length} 位元組；品質 ${quality}`);
  }
  const average = outputs.reduce((total, item) => total + item.data.length, 0) / outputs.length;
  console.log(`共 ${outputs.length} 張；平均 ${average.toFixed(2)} 位元組；單張上限 ${MAX_BYTES} 位元組。`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  buildImages().catch(error => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
