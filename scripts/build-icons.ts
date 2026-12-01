import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

// 獨立的山景圖示，不使用題目圖片，也不含文字。
const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="108" fill="#235d50"/><rect x="82" y="104" width="348" height="304" rx="32" fill="#f1f4ed"/><circle cx="330" cy="191" r="39" fill="#edbb63"/><path d="M104 366 215 208 296 316 342 257 408 366Z" fill="#73a98c"/></svg>');
await mkdir('public/icons', { recursive: true });
for (const size of [192, 512]) {
  await sharp(svg).resize(size, size).png().toFile(`public/icons/icon-${size}.png`);
}
console.log('已產生 192 與 512 像素圖示');
