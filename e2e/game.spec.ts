import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import type { Idiom } from '../src/game/types';
import { CONFIG } from '../src/game/config';
const idioms: Idiom[] = JSON.parse(readFileSync(new URL('../src/data/idioms.json', import.meta.url), 'utf8'));

const ids = idioms.map(item => item.id);
const tierAt = (index: number) => (index < 4 ? 'easy' : index < 7 ? 'mid' : 'hard');
const groupOf = (members: string[], extra: Record<string, unknown> = {}) => ({
  version: 1, review: false, done: [], entries: members.map((id, index) => ({ id, tier: tierAt(index) })), ...extra,
});
const firstGroup = ids.slice(0, 10);

async function seed(page: Page, patch: Record<string, unknown> = {}, group: unknown = groupOf(firstGroup)) {
  await page.addInitScript(({ key, groupKey, seedKey, patch, group }) => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem(key, JSON.stringify({ version: 1, unlockedLevel: 1, solved: [], coins: 0, hints: {}, ...patch }));
      if (group) localStorage.setItem(groupKey, JSON.stringify(group));
      localStorage.setItem(seedKey, 'e2e');
      sessionStorage.setItem('seeded', '1');
    }
  }, { key: CONFIG.storageKey, groupKey: CONFIG.groupStorageKey, seedKey: CONFIG.seedStorageKey, patch, group });
}
// 答案有重複字時同字有兩塊字磚，已填入的字磚會停用，所以取第一塊還能點的。
const tile = (page: Page, char: string) => page.locator('.tiles button:enabled').filter({ hasText: new RegExp(`^${char}$`) }).first();
async function solve(page: Page, id = '01') {
  for (const char of idioms.find(item => item.id === id)!.text) await tile(page, char).click();
  await expect(page.getByText('成語釋義', { exact: true })).toBeVisible();
}
const idFromUrl = (page: Page) => /#\/level\/(\d+)$/.exec(page.url())![1]!;

test('1. 答對、獎勵與組別進度', async ({ page }) => {
  await seed(page);
  await page.goto('/#/level/01');
  await solve(page);
  await expect(page.getByTestId('coins')).toHaveText('金幣 10');
  await expect(page.getByRole('link', { name: '下一題' })).toBeVisible();
  await page.getByRole('link', { name: '回到本組題目' }).click();
  await expect(page.getByRole('button', { name: '第 1 題，易，已答對', exact: true })).toBeEnabled();
  await expect(page.getByText('本組已答對 1 / 10 題')).toBeVisible();
});

test('2. 答錯晃動、退回再答', async ({ page }) => {
  await seed(page);
  await page.goto('/#/level/01');
  const wrong = await page.locator('.tiles button').evaluateAll((buttons, answer) => buttons.map(b => b.textContent!).filter(c => !answer.includes(c)).slice(0, 4), idioms[0].text);
  // 晃動只持續 shakeMs，輪詢可能在機器忙碌時錯過，所以先裝觀察器記錄 class 是否出現過。
  await page.locator('.slots').evaluate(element => {
    (window as unknown as { sawShake: boolean }).sawShake = false;
    new MutationObserver(() => { if (element.classList.contains('shake')) (window as unknown as { sawShake: boolean }).sawShake = true; }).observe(element, { attributes: true, attributeFilter: ['class'] });
  });
  for (const char of wrong) await tile(page, char).click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { sawShake: boolean }).sawShake)).toBe(true);
  await expect(page.locator('.slots')).not.toHaveClass(/shake/);
  await expect(page.getByTestId('coins')).toHaveText('金幣 0');
  for (const button of await page.locator('.slots button').all()) await button.click();
  await solve(page);
});

test('3. 快速連點不重複填字與獎勵', async ({ page }) => {
  await seed(page);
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
  await seed(page, { solved: ['01'], coins: 50 });
  await page.goto('/#/level/01');
  for (const name of [/揭開一字.*已答對/, /移除干擾字.*已答對/]) await expect(page.getByRole('button', { name })).toBeDisabled();
  await solve(page);
  await expect(page.getByTestId('coins')).toHaveText('金幣 50');
});

test('6. 讀取失敗仍可玩、寫入成功清除警告', async ({ page }) => {
  await page.addInitScript(() => { Storage.prototype.getItem = () => { throw new Error('測試：讀取失敗'); }; });
  await page.goto('/#/');
  await expect(page.getByRole('alert')).toHaveText('進度無法儲存，關閉頁面後會遺失');
  await page.getByRole('button', { name: /^第 1 題/ }).click();
  await solve(page, idFromUrl(page));
  await expect(page.getByTestId('coins')).toHaveText('金幣 10');
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('7. 只能玩本組題目：首頁 10 題，直接網址不在本組且未答對者導回首頁', async ({ page }) => {
  await seed(page);
  await page.goto('/#/');
  await expect(page.locator('.levels button')).toHaveCount(10);
  await expect(page.getByRole('button', { name: '第 4 題，易', exact: true })).toBeEnabled();
  await expect(page.getByRole('button', { name: '第 5 題，中', exact: true })).toBeEnabled();
  await expect(page.getByRole('button', { name: '第 10 題，難', exact: true })).toBeEnabled();
  await page.goto('/#/level/' + ids[10]);
  await expect(page).toHaveURL(/#\/$/);
  await expect(page.locator('.levels')).toBeVisible();
});

test('8. 答完一組：顯示本組完成，開始下一組後重抽 10 題且不含已答對題', async ({ page }) => {
  await seed(page, { solved: firstGroup.slice(0, 9) });
  await page.goto('/#/level/' + firstGroup[9]);
  await solve(page, firstGroup[9]);
  await expect(page.getByRole('heading', { name: '本組完成' })).toBeVisible();
  await expect(page.getByRole('link', { name: '下一題' })).toHaveCount(0);
  await page.getByRole('button', { name: '開始下一組' }).click();
  await expect(page).toHaveURL(/#\/$/);
  await expect(page.locator('.levels button')).toHaveCount(10);
  const labels = await page.locator('.levels button').evaluateAll(buttons => buttons.map(button => button.getAttribute('aria-label')!));
  expect(labels.map(label => label.slice(label.indexOf('，') + 1)).join()).toBe('易,易,易,易,中,中,中,難,難,難');
  const stored = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), CONFIG.groupStorageKey);
  expect(stored.entries).toHaveLength(10);
  for (const entry of stored.entries) expect(firstGroup).not.toContain(entry.id);
});

test('8b. 重新整理後沿用尚未完成的一組，不重抽', async ({ page }) => {
  await seed(page);
  await page.goto('/#/');
  const before = await page.evaluate(key => localStorage.getItem(key), CONFIG.groupStorageKey);
  await page.reload();
  await expect(page.locator('.levels button')).toHaveCount(10);
  expect(await page.evaluate(key => localStorage.getItem(key), CONFIG.groupStorageKey)).toBe(before);
});

test('8c. 已完成的一組在下次進入遊戲時重抽新的一組', async ({ page }) => {
  await seed(page, { solved: firstGroup });
  await page.goto('/#/');
  const stored = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), CONFIG.groupStorageKey);
  expect(stored.entries).toHaveLength(10);
  for (const entry of stored.entries) expect(firstGroup).not.toContain(entry.id);
});

test('8d. 可接受說法：守株待兔也可排成待兔守株', async ({ page }) => {
  const idiom = idioms.find(item => item.text === '守株待兔')!;
  expect(idiom.accepted).toContain('待兔守株');
  await seed(page, {}, groupOf([idiom.id, ...ids.filter(id => id !== idiom.id).slice(0, 9)]));
  await page.goto('/#/level/' + idiom.id);
  for (const char of '待兔守株') await tile(page, char).click();
  await expect(page.getByText('成語釋義', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('守株待兔');
});

test('8e. 複習組：四格全部揭開的題目一進入就算完成，本組仍可完成', async ({ page }) => {
  const id = ids[0]!;
  await seed(page, { solved: ids, hints: { [id]: { revealed: [0, 1, 2, 3], removedTiles: [] } } }, groupOf(firstGroup, { review: true }));
  await page.goto('/#/level/' + id);
  await expect(page.getByText('成語釋義', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: '回到本組題目' }).click();
  await expect(page.getByText('複習組已答對 1 / 10 題')).toBeVisible();
  for (const other of firstGroup.slice(1)) {
    await page.goto('/#/level/' + other);
    await solve(page, other);
  }
  await page.goto('/#/');
  await expect(page.getByRole('button', { name: '開始下一組' })).toBeVisible();
});

test('8f. 答案有重複字：虎視眈眈的兩個眈各用一塊字磚，可答對', async ({ page }) => {
  const idiom = idioms.find(item => item.text === '虎視眈眈')!;
  await seed(page, {}, groupOf([idiom.id, ...ids.filter(id => id !== idiom.id).slice(0, 9)]));
  await page.goto('/#/level/' + idiom.id);
  expect(await page.locator('.tiles button').filter({ hasText: /^眈$/ }).count()).toBe(2);
  await solve(page, idiom.id);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('虎視眈眈');
});

test('8g. 答案有重複字：揭字提示連續揭開四格也不擠掉已鎖定的字', async ({ page }) => {
  const idiom = idioms.find(item => item.text === '虎視眈眈')!;
  await seed(page, { coins: 200 }, groupOf([idiom.id, ...ids.filter(id => id !== idiom.id).slice(0, 9)]));
  await page.goto('/#/level/' + idiom.id);
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: /揭開一字/ }).click();
  await expect(page.getByText('成語釋義', { exact: true })).toBeVisible();
});

test('9. 離線作答、190 張圖與授權檔快取', async ({ page, context }) => {
  await seed(page);
  await page.goto('/#/');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) await new Promise<void>(resolve => navigator.serviceWorker.addEventListener('controllerchange', () => resolve(), { once: true }));
  });
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('button', { name: /^第 1 題/ }).click();
  await solve(page, idFromUrl(page));
  const paths = [...idioms.map(item => item.image), 'license/idioms-usage.pdf', 'license/attribution.txt'];
  const responses = await page.evaluate(async paths => Promise.all(paths.map(async path => {
    const response = await fetch(path);
    return { path, status: response.status, bytes: (await response.arrayBuffer()).byteLength };
  })), paths);
  for (const response of responses) { expect(response.status, response.path).toBe(200); expect(response.bytes, response.path).toBeGreaterThan(0); }
  await page.getByRole('link', { name: '關於', exact: true }).click();
  await expect(page.getByRole('heading', { name: '關於看圖猜成語' })).toBeVisible();
});

test('10. 190 題字庫字型檢查與逐頁截圖', async ({ page }, testInfo) => {
  test.setTimeout(180_000);
  // 已答對的題目可直接進入複習，所以全部標為已答對就能逐題檢查。
  await seed(page, { solved: ids }, null);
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
  await page.goto('/#/');
  await expect(page.getByRole('alert')).toHaveText('進度資料異常，已重設為初始進度');
  await page.getByRole('button', { name: /^第 1 題/ }).click();
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('測試：寫入失敗'); }; });
  await solve(page, idFromUrl(page));
  await expect(page.getByText('進度無法儲存，關閉頁面後會遺失', { exact: true })).toBeVisible();
  await expect(page.getByTestId('coins')).toHaveText('金幣 10');
});

test('注音與釋義保留逐字原文和標記', async ({ page }) => {
  await seed(page, { solved: ids }, null);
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
