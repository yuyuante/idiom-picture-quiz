import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createGame, hintReason, transition } from './game/board';
import type { Action } from './game/board';
import { CONFIG } from './game/config';
import idioms from './data/idioms.json';
import attribution from '../public/license/attribution.txt?raw';
import { loadProgressDetailed, saveProgress } from './game/progress';
import './style.css';

const home = '#/';
const levelUrl = (id: string) => `#/level/${id}`;

function App() {
  const [loaded] = useState(() => loadProgressDetailed(idioms));
  const [progress, setProgress] = useState(loaded.progress);
  const [warning, setWarning] = useState(loaded.failure === 'storage');
  const [invalid, setInvalid] = useState(loaded.failure === 'invalid');
  const [route, setRoute] = useState(location.hash || home);
  const [game, setGame] = useState<ReturnType<typeof createGame> | null>(null);
  const current = useRef(game);
  const progressRef = useRef(progress);
  const persist = (next: typeof progress) => {
    const saved = saveProgress(next);
    setWarning(!saved);
    if (saved) setInvalid(false);
    progressRef.current = next;
    setProgress(next);
  };
  useEffect(() => {
    const navigate = () => setRoute(location.hash || home);
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  useEffect(() => {
    const match = /^#\/level\/(\d{2})$/.exec(route);
    if (route === home || route === '#/about') {
      current.current = null;
      setGame(null);
      return;
    }
    const idiom = idioms.find(item => item.id === match?.[1]);
    if (!idiom || Number(idiom.id) > progressRef.current.unlockedLevel) {
      location.replace(home);
      return;
    }
    const next = createGame(idiom, idioms, progressRef.current);
    if (next.progress !== progressRef.current) persist(next.progress);
    current.current = next;
    setGame(next);
  }, [route]);
  const act = (action: Action) => {
    if (!current.current) return;
    const next = transition(current.current, action);
    if (next === current.current) return;
    if (next.progress !== current.current.progress) persist(next.progress);
    current.current = next;
    setGame(next);
  };
  useEffect(() => {
    if (game?.status !== 'wrong') return;
    const timer = setTimeout(() => act({ type: 'finish-wrong' }), CONFIG.shakeMs);
    return () => clearTimeout(timer);
  }, [game]);
  const busy = game?.status === 'wrong';
  return <main>
    {warning && <p role="alert">進度無法儲存，關閉頁面後會遺失</p>}
    {invalid && <p role="alert">進度資料異常，已重設為初始進度</p>}
    <header><a href={home} onClick={event => { if (busy) event.preventDefault(); }}>看圖猜成語</a><span data-testid="coins">金幣 {progress.coins}</span></header>
    <nav aria-label="主要導覽"><a href={home} onClick={event => { if (busy) event.preventDefault(); }}>關卡選擇</a><a href="#/about" onClick={event => { if (busy) event.preventDefault(); }}>關於</a></nav>
    {route === home && <>
      <h1>一張圖，四個字。</h1><p className="intro">慢慢看，想一想。從熟悉的成語開始。</p>
      <p>已答對 {progress.solved.length} / {CONFIG.levelCount} 關</p>
      <div className="levels" aria-label="關卡選擇">{idioms.map(item => <button key={item.id} disabled={Number(item.id) > progress.unlockedLevel} onClick={() => { location.hash = levelUrl(item.id); }} aria-label={`第 ${Number(item.id)} 關${Number(item.id) > progress.unlockedLevel ? '，未解鎖' : ''}`}><span>{item.id}</span><small>{Number(item.id) > progress.unlockedLevel ? '🔒' : progress.solved.includes(item.id) ? '已答對' : '挑戰'}</small></button>)}</div>
    </>}
    {route === '#/about' && <article><h1>關於看圖猜成語</h1><p>{CONFIG.levelCount} 道看圖猜成語關卡，可離線遊玩。進度儲存在目前瀏覽器，清除網站資料會移除進度。</p><h2>題庫與授權</h2><p className="original">{attribution}</p><p><a href="http://creativecommons.org/licenses/by-nd/3.0/tw/legalcode" target="_blank" rel="noreferrer">CC BY-ND 臺灣 3.0 授權條款</a></p><p><a href="license/idioms-usage.pdf">官方公眾授權使用說明</a></p><p><a href="license/attribution.txt">姓名標示文字檔</a></p><h2>圖片來源</h2><p>題目圖片由 AI 產生，作為成語的聯想線索。圖片不代表典故的史實重現。</p></article>}
    {game && route === levelUrl(game.idiom.id) && (game.status === 'correct' ? <article className="success" role="status">
      <p className="eyebrow">第 {Number(game.idiom.id)} 關 · 答對了！</p><h1>{game.idiom.text}</h1>
      <p className="original zhuyin" data-testid="zhuyin">{game.idiom.zhuyin}</p><h2>成語釋義</h2><p className="original" data-testid="definition">{game.idiom.definition}</p>
      <p><a href={game.idiom.sourceUrl} target="_blank" rel="noreferrer">查看《成語典》原文</a></p><p className="original attribution">{attribution}</p>
      {Number(game.idiom.id) < CONFIG.levelCount ? <a className="primary" href={levelUrl(String(Number(game.idiom.id) + 1).padStart(2, '0'))}>下一關</a> : <h2>全部通關</h2>}<p><a href={home}>回到關卡選擇</a></p>
    </article> : <>
      <h1>第 {Number(game.idiom.id)} 關 <small>看圖，選出四個字</small></h1>
      <div className="clue"><img src={game.idiom.image} alt={`第 ${Number(game.idiom.id)} 關線索圖`} width="512" height="512" /></div>
      <div className={`slots ${busy ? 'shake' : ''}`} aria-label="作答格">{game.slots.map((slot, index) => <button key={index} aria-label={`第 ${index + 1} 格${slot.locked ? '，已鎖定' : ''}`} disabled={slot.locked || game.status !== 'playing'} onClick={() => act({ type: 'return', index })}>{slot.tileIndex === null ? '' : game.tiles[slot.tileIndex].char}{slot.locked && <small>鎖定</small>}</button>)}</div>
      <p className="feedback" role="status">{busy ? '再想想！點格子可退回重選。' : '點選字庫填入；點作答格可退回。'}</p>
      <div className="tiles" aria-label="字庫">{game.tiles.filter(tile => !game.progress.hints[game.idiom.id]?.removedTiles.includes(tile.index)).map(tile => <button key={tile.index} disabled={game.status !== 'playing' || game.slots.some(slot => slot.tileIndex === tile.index)} onClick={() => act({ type: 'select', index: tile.index })}>{tile.char}</button>)}</div>
      <div className="hints">{(['reveal', 'remove'] as const).map(kind => <button key={kind} disabled={hintReason(game, kind) !== null} onClick={() => act({ type: kind })}>{kind === 'reveal' ? `揭開一字 · ${CONFIG.revealCost}` : `移除干擾字 · ${CONFIG.removeCost}`}<small>{hintReason(game, kind) ?? '可以購買'}</small></button>)}</div>
    </>)}
  </main>;
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
