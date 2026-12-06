import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createGame, hintReason, transition } from './game/board';
import type { Action } from './game/board';
import { CONFIG } from './game/config';
import idiomsData from './data/idioms.json';
import attribution from '../public/license/attribution.txt?raw';
import { loadProgressDetailed, saveProgress } from './game/progress';
import { drawGroup, randomSource, TIER_LABEL, usableCount } from './game/groups';
import { doneIds, isComplete, loadGroup, newGroupState, saveGroup } from './game/group-store';
import type { GroupState } from './game/group-store';
import type { Idiom } from './game/types';
import './style.css';

const idioms = idiomsData as Idiom[];
const home = '#/';
function readSeed(): string | null {
  try { return localStorage.getItem(CONFIG.seedStorageKey); } catch { return null; }
}
const levelUrl = (id: string) => `#/level/${id}`;

function App() {
  const [loaded] = useState(() => loadProgressDetailed(idioms));
  const [progress, setProgress] = useState(loaded.progress);
  const [warning, setWarning] = useState(loaded.failure === 'storage');
  const [invalid, setInvalid] = useState(loaded.failure === 'invalid');
  const [random] = useState(() => randomSource(readSeed()));
  // 進入遊戲時才抽組：有尚未完成的一組就沿用，沒有才依目前題庫與難度分數重抽。
  const [group, setGroup] = useState<GroupState>(() => loadGroup(idioms, loaded.progress) ?? newGroupState(drawGroup(idioms, loaded.progress.solved, random)));
  const groupRef = useRef(group);
  groupRef.current = group;
  useEffect(() => { saveGroup(group); }, [group]);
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
    const match = /^#\/level\/(\d{2,3})$/.exec(route);
    if (route === home || route === '#/about') {
      current.current = null;
      setGame(null);
      return;
    }
    const idiom = idioms.find(item => item.id === match?.[1]);
    // 只能玩目前這一組的題目，或已經答對的題目（複習）。
    if (!idiom || !(groupRef.current.entries.some(entry => entry.id === idiom.id) || progressRef.current.solved.includes(idiom.id))) {
      location.replace(home);
      return;
    }
    const next = createGame(idiom, idioms, progressRef.current);
    if (next.progress !== progressRef.current) persist(next.progress);
    // 複習題的四格若已全部揭開，開場就是答對狀態，不會經過 act，所以在這裡補記完成。
    if (next.status === 'correct' && groupRef.current.review) {
      setGroup(old => old.done.includes(idiom.id) ? old : { ...old, done: [...old.done, idiom.id] });
    }
    current.current = next;
    setGame(next);
  }, [route]);
  const act = (action: Action) => {
    if (!current.current) return;
    const next = transition(current.current, action);
    if (next === current.current) return;
    if (next.progress !== current.current.progress) persist(next.progress);
    if (next.status === 'correct' && current.current.status !== 'correct' && groupRef.current.review) {
      const id = next.idiom.id;
      setGroup(old => old.done.includes(id) ? old : { ...old, done: [...old.done, id] });
    }
    current.current = next;
    setGame(next);
  };
  const nextGroup = () => {
    setGroup(newGroupState(drawGroup(idioms, progressRef.current.solved, random)));
    location.hash = home;
  };
  const done = doneIds(group, progress);
  const complete = isComplete(group, progress);
  const usable = usableCount(idioms.length);
  const position = (id: string) => group.entries.findIndex(entry => entry.id === id) + 1;
  const nextOpen = (id: string) => {
    const order = group.entries.map(entry => entry.id);
    const start = order.indexOf(id);
    return [...order.slice(start + 1), ...order.slice(0, Math.max(start, 0))].find(other => !done.includes(other) && other !== id);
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
    <nav aria-label="主要導覽"><a href={home} onClick={event => { if (busy) event.preventDefault(); }}>本組題目</a><a href="#/about" onClick={event => { if (busy) event.preventDefault(); }}>關於</a></nav>
    {route === home && <>
      <h1>一張圖，四個字。</h1><p className="intro">慢慢看，想一想。從熟悉的成語開始。</p>
      <p>{group.review ? '複習組' : '本組'}已答對 {done.length} / {group.entries.length} 題；累計答對 {progress.solved.length} 題，題庫 {usable} 題</p>
      {complete && <p><button className="primary" onClick={nextGroup}>開始下一組</button></p>}
      <div className="levels" aria-label="本組題目">{group.entries.map((entry, index) => <button key={entry.id} onClick={() => { location.hash = levelUrl(entry.id); }} aria-label={`第 ${index + 1} 題，${TIER_LABEL[entry.tier]}${done.includes(entry.id) ? '，已答對' : ''}`}><span>{index + 1}</span><small>{done.includes(entry.id) ? '已答對' : TIER_LABEL[entry.tier]}</small></button>)}</div>
    </>}
    {route === '#/about' && <article><h1>關於看圖猜成語</h1><p>{usable} 題看圖猜成語，每組 10 題（易 4、中 3、難 3），可離線遊玩。進度儲存在目前瀏覽器，清除網站資料會移除進度。</p><h2>題庫與授權</h2><p className="original">{attribution}</p><p><a href="http://creativecommons.org/licenses/by-nd/3.0/tw/legalcode" target="_blank" rel="noreferrer">CC BY-ND 臺灣 3.0 授權條款</a></p><p><a href="license/idioms-usage.pdf">官方公眾授權使用說明</a></p><p><a href="license/attribution.txt">姓名標示文字檔</a></p><h2>圖片來源</h2><p>題目圖片由 AI 產生，作為成語的聯想線索。圖片不代表典故的史實重現。</p></article>}
    {game && route === levelUrl(game.idiom.id) && (game.status === 'correct' ? <article className="success" role="status">
      <p className="eyebrow">{position(game.idiom.id) ? `本組第 ${position(game.idiom.id)} 題` : '複習'} · 答對了！</p><h1>{game.idiom.text}</h1>
      <p className="original zhuyin" data-testid="zhuyin">{game.idiom.zhuyin}</p><h2>成語釋義</h2><p className="original" data-testid="definition">{game.idiom.definition}</p>
      <p><a href={game.idiom.sourceUrl} target="_blank" rel="noreferrer">查看《成語典》原文</a></p><p className="original attribution">{attribution}</p>
      {nextOpen(game.idiom.id) ? <a className="primary" href={levelUrl(nextOpen(game.idiom.id)!)}>下一題</a> : complete ? <><h2>本組完成</h2><p><button className="primary" onClick={nextGroup}>開始下一組</button></p></> : null}<p><a href={home}>回到本組題目</a></p>
    </article> : <>
      <h1>{position(game.idiom.id) ? `第 ${position(game.idiom.id)} 題` : '複習'} <small>看圖，選出四個字</small></h1>
      <div className="clue"><img src={game.idiom.image} alt={position(game.idiom.id) ? `第 ${position(game.idiom.id)} 題線索圖` : '複習題線索圖'} width="512" height="512" /></div>
      <div className={`slots ${busy ? 'shake' : ''}`} aria-label="作答格">{game.slots.map((slot, index) => <button key={index} aria-label={`第 ${index + 1} 格${slot.locked ? '，已鎖定' : ''}`} disabled={slot.locked || game.status !== 'playing'} onClick={() => act({ type: 'return', index })}>{slot.tileIndex === null ? '' : game.tiles[slot.tileIndex].char}{slot.locked && <small>鎖定</small>}</button>)}</div>
      <p className="feedback" role="status">{busy ? '再想想！點格子可退回重選。' : '點選字庫填入；點作答格可退回。'}</p>
      <div className="tiles" aria-label="字庫">{game.tiles.filter(tile => !game.progress.hints[game.idiom.id]?.removedTiles.includes(tile.index)).map(tile => <button key={tile.index} disabled={game.status !== 'playing' || game.slots.some(slot => slot.tileIndex === tile.index)} onClick={() => act({ type: 'select', index: tile.index })}>{tile.char}</button>)}</div>
      <div className="hints">{(['reveal', 'remove'] as const).map(kind => <button key={kind} disabled={hintReason(game, kind) !== null} onClick={() => act({ type: kind })}>{kind === 'reveal' ? `揭開一字 · ${CONFIG.revealCost}` : `移除干擾字 · ${CONFIG.removeCost}`}<small>{hintReason(game, kind) ?? '可以購買'}</small></button>)}</div>
    </>)}
  </main>;
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
