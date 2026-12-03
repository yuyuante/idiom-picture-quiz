import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import type { Idiom } from '../src/game/types';
import { CONFIG } from '../src/game/config';
const idioms: Idiom[] = JSON.parse(readFileSync(new URL('../src/data/idioms.json', import.meta.url), 'utf8'));

async function seed(page: Page, patch: Record<string, unknown> = {}) {
  await page.addInitScript(({ key, patch }) => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem(key, JSON.stringify({ version: 1, unlockedLevel: 1, solved: [], coins: 0, hints: {}, ...patch }));
      sessionStorage.setItem('seeded', '1');
    }
  }, { key: CONFIG.storageKey, patch });
}
const tile = (page: Page, char: string) => page.locator('.tiles').getByRole('button', { name: char, exact: true });
async function solve(page: Page, id = '01') {
  for (const char of idioms.find(item => item.id === id)!.text) await tile(page, char).click();
  await expect(page.getByText('成語釋義', { exact: true })).toBeVisible();
}

test('1. 答對、獎勵與解鎖', async ({ page }) => {
  await page.goto('/#/level/01');
  await solve(page);
  await expect(page.getByTestId('coins')).toHaveText('金幣 10');
  await page.getByRole('link', { name: '回到關卡選擇' }).click();
  await expect(page.getByRole('button', { name: '第 2 關', exact: true })).toBeEnabled();
});

test('2. 答錯晃動、退回再答', async ({ page }) => {
  await page.goto('/#/level/01');
  const wrong = await page.locator('.tiles button').evaluateAll((buttons, answer) => buttons.map(b => b.textContent!).filter(c => !answer.includes(c)).slice(0, 4), idioms[0].text);
  for (const char of wrong) await tile(page, char).click();
  await expect(page.locator('.slots')).toHaveClass(/shake/);
  await expect(page.locator('.slots')).not.toHaveClass(/shake/);
  await expect(page.getByTestId('coins')).toHaveText('金幣 0');
  for (const button of await page.locator('.slots button').all()) await button.click();
  await solve(page);
});

test('3. 快速連點不重複填字與獎勵', async ({ page }) => {
  await page.goto('/#/level/01');
  await tile(page, idioms[0].text[0]).evaluate(button => { for (let i = 0; i < 5; i++) (button as HTMLButtonElement).click(); });
  await expect(page.locator('.slots button').filter({ hasText: idioms[0].text[0] })).toHaveCount(1);
  for (const char of idioms[0].text.slice(1, 3)) await tile(page, char).click();
  await tile(page, idioms[0].text[3]).evaluate(button => { for (let i = 0; i < 5; i++) (button as HTMLButtonElement).click(); });
  await expect(page.getByTestId('coins')).toHaveText('金幣 10');
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!).coins, CONFIG.storageKey)).toBe(10);
});

test('4. 提示扣款、鎖定與重新整理', async ({ page }) => {
  await seed(page, { coins: 50 });
  await page.goto('/#/level/01');
  await page.getByRole('button', { name: /移除干擾字/ }).click();
  await expect(page.getByTestId('coins')).toHaveText('金幣 30');
  await expect(page.locator('.tiles button')).toHaveCount(19);
  await page.getByRole('button', { name: /揭開一字/ }).click();
  await expect(page.getByTestId('coins')).toHaveText('金幣 0');
  await page.reload();
  await expect(page.getByTestId('coins')).toHaveText('金幣 0');
  await expect(page.locator('.tiles button')).toHaveCount(19);
  await expect(page.getByRole('button', { name: '第 1 格，已鎖定' })).toBeDisabled();
  await expect(page.getByRole('button', { name: '第 1 格，已鎖定' })).toContainText(idioms[0].text[0]);
  await expect(page.getByRole('button', { name: /揭開一字.*金幣不足/ })).toBeDisabled();
  await expect(page.getByRole('button', { name: /移除干擾字.*已使用/ })).toBeDisabled();
});

test('5. 重玩不加幣、停用提示', async ({ page }) => {
  await seed(page, { solved: ['01'], unlockedLevel: 2, coins: 50 });
  await page.goto('/#/level/01');
  for (const name of [/揭開一字.*已答對/, /移除干擾字.*已答對/]) await expect(page.getByRole('button', { name })).toBeDisabled();
  await solve(page);
  await expect(page.getByTestId('coins')).toHaveText('金幣 50');
});

test('6. 讀取失敗仍可玩、寫入成功清除警告', async ({ page }) => {
  await page.addInitScript(() => { Storage.prototype.getItem = () => { throw new Error('測試：讀取失敗'); }; });
  await page.goto('/#/level/01');
  await expect(page.getByRole('alert')).toHaveText('進度無法儲存，關閉頁面後會遺失');
  await solve(page);
  await expect(page.getByTestId('coins')).toHaveText('金幣 10');
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('7. 阻擋未解鎖關卡與直接網址', async ({ page }) => {
  await page.goto('/#/');
  await expect(page.locator('.levels button')).toHaveCount(53);
  await expect(page.getByRole('button', { name: '第 2 關，未解鎖' })).toBeDisabled();
  await page.goto('/#/level/02');
  await expect(page).toHaveURL(/#\/$/);
  await expect(page.locator('.levels')).toBeVisible();
});

test('8. 第 53 關全部通關', async ({ page }) => {
  await seed(page, { unlockedLevel: 53 });
  await page.goto('/#/level/53');
  await solve(page, '53');
  await expect(page.getByRole('heading', { name: '全部通關' })).toBeVisible();
  await expect(page.getByRole('link', { name: '下一關' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: '回到關卡選擇' })).toBeVisible();
});

test('9. 離線作答、53 張圖與授權檔快取', async ({ page, context }) => {
  await page.goto('/#/');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) await new Promise<void>(resolve => navigator.serviceWorker.addEventListener('controllerchange', () => resolve(), { once: true }));
  });
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('button', { name: '第 1 關', exact: true }).click();
  await solve(page);
  const paths = [...idioms.map(item => item.image), 'license/idioms-usage.pdf', 'license/attribution.txt'];
  const responses = await page.evaluate(async paths => Promise.all(paths.map(async path => {
    const response = await fetch(path);
    return { path, status: response.status, bytes: (await response.arrayBuffer()).byteLength };
  })), paths);
  for (const response of responses) { expect(response.status, response.path).toBe(200); expect(response.bytes, response.path).toBeGreaterThan(0); }
  await page.getByRole('link', { name: '關於', exact: true }).click();
  await expect(page.getByRole('heading', { name: '關於看圖猜成語' })).toBeVisible();
});

test('10. 53 題字庫字型檢查與逐頁截圖', async ({ page }, testInfo) => {
  test.setTimeout(180_000);
  await seed(page, { unlockedLevel: 53 });
  for (const idiom of idioms) {
    await page.goto(`/#/level/${idiom.id}`);
    await expect(page.locator('.tiles button')).toHaveCount(24);
    await expect(page.locator('.clue img')).toBeVisible();
    await page.locator('.clue img').evaluate(async image => { await (image as HTMLImageElement).decode(); });
    const checks = await page.locator('.tiles button').evaluateAll(async buttons => {
      await document.fonts.ready;
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      return buttons.map(button => {
        const style = getComputedStyle(button);
        ctx.font = `${style.fontSize} ${style.fontFamily}`;
        const char = button.textContent!;
        return { char, width: ctx.measureText(char).width, loaded: document.fonts.check(ctx.font, char) };
      });
    });
    for (const check of checks) { expect(check.width, `${idiom.id}：${check.char}`).toBeGreaterThan(0); expect(check.loaded, `${idiom.id}：${check.char}`).toBe(true); }
    await page.screenshot({ path: testInfo.outputPath(`${idiom.id}.png`), fullPage: true });
  }
});

test('資料損毀訊息與寫入失敗訊息分開', async ({ page }) => {
  await page.addInitScript(key => { localStorage.setItem(key, '{'); }, CONFIG.storageKey);
  await page.goto('/#/level/01');
  await expect(page.getByRole('alert')).toHaveText('進度資料異常，已重設為初始進度');
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('測試：寫入失敗'); }; });
  await solve(page);
  await expect(page.getByText('進度無法儲存，關閉頁面後會遺失', { exact: true })).toBeVisible();
  await expect(page.getByTestId('coins')).toHaveText('金幣 10');
});

test('注音與釋義保留逐字原文和標記', async ({ page }) => {
  await seed(page, { unlockedLevel: 53 });
  const marked = idioms.filter(item => /[＃△]|（變）|[\r\n]/.test(item.definition + item.zhuyin));
  expect(marked.length).toBeGreaterThan(0);
  for (const idiom of marked) {
    await page.goto(`/#/level/${idiom.id}`);
    await solve(page, idiom.id);
    expect(await page.getByTestId('definition').textContent()).toBe(idiom.definition);
    expect(await page.getByTestId('zhuyin').textContent()).toBe(idiom.zhuyin);
    await expect(page.getByTestId('definition')).toHaveCSS('white-space', 'pre-line');
    await expect(page.getByTestId('zhuyin')).toHaveCSS('white-space', 'pre-line');
  }
});

test('分鏡輪播：依序聚焦各格，結束後顯示全圖，可重播', async ({ page }) => {
  await seed(page, { unlockedLevel: 53 });
  await page.goto('/#/level/51');
  const veils = page.getByTestId('veil');
  await expect(veils).toHaveCount(3);
  await expect(veils.nth(0)).not.toHaveClass(/on/);
  await expect(veils.nth(1)).toHaveClass(/on/);
  await expect(veils.nth(1)).not.toHaveClass(/on/, { timeout: 5000 });
  await expect(page.getByRole('button', { name: '逐格播放' })).toBeVisible({ timeout: 8000 });
  for (let i = 0; i < 3; i++) await expect(veils.nth(i)).not.toHaveClass(/on/);
  await page.getByRole('button', { name: '逐格播放' }).click();
  await expect(veils.nth(0)).not.toHaveClass(/on/);
  await expect(veils.nth(2)).toHaveClass(/on/);
  await page.getByRole('button', { name: '看全圖' }).click();
  for (let i = 0; i < 3; i++) await expect(veils.nth(i)).not.toHaveClass(/on/);
});

test('分鏡輪播：減少動態效果時不自動播放', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await seed(page, { unlockedLevel: 53 });
  await page.goto('/#/level/51');
  await expect(page.getByRole('button', { name: '逐格播放' })).toBeVisible();
  for (let i = 0; i < 3; i++) await expect(page.getByTestId('veil').nth(i)).not.toHaveClass(/on/);
});

test('沒有分鏡資料的關卡不顯示播放按鈕', async ({ page }) => {
  await page.goto('/#/level/01');
  await expect(page.getByTestId('veil')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /逐格播放|看全圖/ })).toHaveCount(0);
});
