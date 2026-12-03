import { describe, expect, it } from 'vitest';
import idioms from './idioms.json';
import panels from './panels.json';

describe('分鏡資料', () => {
  const entries = Object.entries(panels as Record<string, { x: number; y: number; w: number; h: number }[]>);
  it('至少有一題，且題號存在於題庫', () => {
    expect(entries.length).toBeGreaterThan(0);
    for (const [id] of entries) expect(idioms.some(item => item.id === id), id).toBe(true);
  });
  it.each(entries)('%s 的分鏡為 2 至 3 格，在圖內、由上到下、互不重疊且涵蓋全圖', (_id, list) => {
    expect(list.length).toBeGreaterThanOrEqual(2);
    expect(list.length).toBeLessThanOrEqual(3);
    let bottom = 0;
    for (const panel of list) {
      expect(panel.x).toBeGreaterThanOrEqual(0);
      expect(panel.x + panel.w).toBeLessThanOrEqual(100);
      expect(panel.y).toBeCloseTo(bottom, 5);
      expect(panel.h).toBeGreaterThan(0);
      bottom = panel.y + panel.h;
    }
    expect(bottom).toBeCloseTo(100, 5);
  });
});
