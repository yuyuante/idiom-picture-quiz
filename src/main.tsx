import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createGame, hintReason, transition } from './game/board';
import type { Action } from './game/board';
import { CONFIG } from './game/config';
import { fixtureIdioms } from './game/__fixtures__/idioms';
import { loadProgress, saveProgress } from './game/progress';
import './style.css';

const clues = [
  <svg viewBox="0 0 320 180" aria-label="試用線索：一條蛇被多畫了腳"><path d="M40 80 Q80 20 120 80 T200 80 T280 80" fill="none" stroke="#55856c" strokeWidth="24" strokeLinecap="round"/><path d="M110 90v40h25 M190 90v40h25" fill="none" stroke="#55856c" strokeWidth="10"/><circle cx="277" cy="76" r="3"/></svg>,
  <svg viewBox="0 0 320 180" aria-label="試用線索：牛面前有人彈琴"><text x="30" y="115" fontSize="80">🐂</text><text x="200" y="115" fontSize="70">🎹</text><path d="M160 30v35m0-35q25-5 25 10" stroke="#55856c" strokeWidth="5" fill="none"/><circle cx="153" cy="66" r="8" fill="#55856c"/></svg>,
  <svg viewBox="0 0 320 180" aria-label="試用線索：有人坐在樹樁旁等兔子"><text x="30" y="120" fontSize="65">🧎</text><path d="M145 75h45v65h-45z" fill="#aa7854"/><ellipse cx="167" cy="75" rx="23" ry="9" fill="#d5ae84"/><text x="230" y="125" fontSize="65">🐇</text></svg>,
];

function App() {
  const [loaded] = useState(() => loadProgress(fixtureIdioms));
  const [progress, setProgress] = useState(loaded.progress);
  const [warning, setWarning] = useState(loaded.failed);
  const [game, setGame] = useState(() => createGame(fixtureIdioms[0], fixtureIdioms, loaded.progress));
  const current = useRef(game);
  const act = (action: Action) => {
    const next = transition(current.current, action);
    if (next === current.current) return;
    if (next.progress !== current.current.progress) {
      if (!saveProgress(next.progress)) setWarning(true);
      setProgress(next.progress);
    }
    current.current = next;
    setGame(next);
  };
  useEffect(() => {
    if (game.status !== 'wrong') return;
    const timer = setTimeout(() => act({ type: 'finish-wrong' }), CONFIG.shakeMs);
    return () => clearTimeout(timer);
  }, [game]);
  const open = (index: number) => {
    const next = createGame(fixtureIdioms[index], fixtureIdioms, progress);
    current.current = next;
    setGame(next);
  };
  const level = fixtureIdioms.findIndex(item => item.id === game.idiom.id);
  return <main>
    {warning && <p role="alert">進度無法儲存，關閉頁面後會遺失</p>}
    <header><span>看圖猜成語</span><span>金幣 {game.progress.coins}</span></header>
    <p className="notice">第 1 階段試玩 · 3 筆假資料與臨時線索圖，非正式題庫</p>
    <nav aria-label="試玩關卡">{fixtureIdioms.map((item, index) => <button key={item.id} aria-current={level === index ? 'step' : undefined} disabled={game.status === 'wrong' || index + 1 > progress.unlockedLevel} onClick={() => open(index)}>第 {index + 1} 關 {progress.solved.includes(item.id) ? '✓' : ''}</button>)}</nav>
    <h1>第 {level + 1} 關 <small>看圖，選出四個字</small></h1>
    <div className="clue">{clues[level]}</div>
    <div className={`slots ${game.status === 'wrong' ? 'shake' : ''}`} aria-label="作答格">{game.slots.map((slot, index) => <button key={index} aria-label={`第 ${index + 1} 格${slot.locked ? '，已鎖定' : ''}`} disabled={slot.locked || game.status !== 'playing'} onClick={() => act({ type: 'return', index })}>{slot.tileIndex === null ? '' : game.tiles[slot.tileIndex].char}{slot.locked && <small>鎖定</small>}</button>)}</div>
    {game.status === 'wrong' && <p role="status">再想想！點格子可退回重選。</p>}
    <div className="tiles">{game.tiles.filter(tile => !game.progress.hints[game.idiom.id]?.removedTiles.includes(tile.index)).map(tile => <button key={tile.index} disabled={game.status !== 'playing' || game.slots.some(slot => slot.tileIndex === tile.index)} onClick={() => act({ type: 'select', index: tile.index })}>{tile.char}</button>)}</div>
    <div className="hints">{(['reveal', 'remove'] as const).map(kind => <button key={kind} disabled={hintReason(game, kind) !== null} onClick={() => act({ type: kind })}>{kind === 'reveal' ? `揭開一字 · ${CONFIG.revealCost}` : `移除干擾字 · ${CONFIG.removeCost}`}<small>{hintReason(game, kind) ?? '可以購買'}</small></button>)}</div>
    {game.status === 'correct' && <section role="status"><h2>答對了！{game.idiom.text}</h2><p>{game.idiom.definition}</p>{level < fixtureIdioms.length - 1 ? <button onClick={() => open(level + 1)}>下一關</button> : <p>3 題試玩結束，可選擇關卡重玩。</p>}</section>}
  </main>;
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
