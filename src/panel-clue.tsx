import React, { useEffect, useState } from 'react';
import { CONFIG } from './game/config';
import type { Panel } from './game/types';
import panelData from './data/panels.json';

const panelsOf = (id: string): Panel[] => (panelData as Record<string, Panel[]>)[id] ?? [];
const prefersReducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// step 為目前聚焦的分鏡索引；-1 表示顯示全圖。其餘分鏡以白色遮罩淡出，只用透明度變化，手機 WebView 也由 GPU 處理。
export function Clue({ id, image }: { id: string; image: string }) {
  const panels = panelsOf(id);
  const [step, setStep] = useState(() => (panels.length > 0 && !prefersReducedMotion() ? 0 : -1));
  useEffect(() => {
    if (step < 0) return;
    const timer = setTimeout(() => setStep(step + 1 < panels.length ? step + 1 : -1), CONFIG.panelMs);
    return () => clearTimeout(timer);
  }, [step, panels.length]);
  return <div className="clue">
    <div className="clue-frame">
      <img src={image} alt={`第 ${Number(id)} 關線索圖`} width="512" height="512" />
      {panels.map((panel, index) => <div key={index} data-testid="veil" className={`veil ${step >= 0 && step !== index ? 'on' : ''}`} style={{ top: `${panel.y}%`, height: `${panel.h}%` }} aria-hidden="true" />)}
    </div>
    {panels.length > 0 && <button type="button" className="clue-control" onClick={() => setStep(step >= 0 ? -1 : 0)}>{step >= 0 ? '看全圖' : '逐格播放'}</button>}
  </div>;
}
