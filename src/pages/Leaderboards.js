import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import appLogo from '../assets/kibitzz_logo.png';
import { QRCodeSVG } from 'qrcode.react';

// Published Brilliancy Board leaderboards. Reads only /api/public, which serves
// frozen snapshots, so nothing shows here until an organiser publishes a round.
// Defaults to same-origin (/api/*) so Vercel/dev proxies handle routing without CORS.
export const PUBLIC_API = (process.env.REACT_APP_API_URL || '').replace(/\/+$/, '');
// Where the hall QR code sends phones. Set it when the TV runs on a local or preview address.
const PUBLIC_SITE = process.env.REACT_APP_PUBLIC_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : 'https://kibitzz.in');

// Holds the chess library, so it loads only when a brilliant move is on screen
const BrilliantReplay = lazy(() => import('./BrilliantReplay'));

const SLIDE_MS = 8000;

// Hall TV mode (?tv=1): one screen, no scrolling, read from across the room
const TV_SLIDE_MS = 15000;
const TV_PAGE_MS = 9000;       // category cards page through at this pace
const TV_CATS_PER_PAGE = 4;
const CAT_TOP = 5;            // lines shown on each category card
const TV_ROWS = 4;             // open lines shown under the podium
const BRAND_MS = 10000;        // the Kibitzz spot, once per full rotation
const REFRESH_MS = 60000;

const AWARDS = {
  best_game: { title: 'Best Game', short: 'Best game', blurb: 'Highest game quality: accuracy, weighted towards the critical moments.' },
  brilliant_move: { title: 'Brilliant Move', short: 'Brilliant', blurb: 'Sacrifices that were the only good move. Players are ranked by how many they found.' },
  comeback: { title: 'Best Comeback', short: 'Comeback', blurb: 'Wins from the worst position, by the lowest winning chance the player held.' },
  clean_game: { title: 'Clean Game', short: 'Clean game', blurb: 'Players who played a game without a serious mistake.' },
};

async function getJson(path, options) {
  const res = await fetch(PUBLIC_API + path, options);
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(body?.error?.message || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return body;
}

// With refreshMs, re-reads quietly and only updates when the answer changed, so a
// screen left open in the hall follows new settings without replaying its animations.
function useJson(path, refreshMs) {
  const [state, setState] = useState({ loading: !!path, data: null, error: null });
  useEffect(() => {
    if (!path) {
      setState({ loading: false, data: null, error: null });
      return undefined;
    }
    let live = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    getJson(path).then(
      (data) => live && setState({ loading: false, data, error: null }),
      (error) => live && setState({ loading: false, data: null, error }),
    );
    const timer = refreshMs && setInterval(() => {
      getJson(path, { cache: 'no-cache' }).then(
        (data) => live && setState((s) => (JSON.stringify(s.data) === JSON.stringify(data) ? s : { loading: false, data, error: null })),
        () => {},
      );
    }, refreshMs);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [path, refreshMs]);
  return state;
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return undefined;
    setReduced(mq.matches);
    const on = (e) => setReduced(e.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);
  return reduced;
}

// Counts from 0 to the target each time the slide mounts
function CountUp({ value: raw, decimals = 0, delay = 0 }) {
  const value = Number.isFinite(Number(raw)) && raw !== null ? Number(raw) : 0;
  const reduced = useReducedMotion();
  const valid = Number.isFinite(value);
  const [shown, setShown] = useState(reduced && valid ? value : 0);
  useEffect(() => {
    if (!valid) return undefined;
    if (reduced) { setShown(value); return undefined; }
    let raf;
    let start;
    const duration = 1100;
    const tick = (t) => {
      if (start === undefined) start = t + delay;
      const p = Math.min(1, Math.max(0, (t - start) / duration));
      setShown(value * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // Animation frames pause in background tabs; make sure the real number lands
    const done = setTimeout(() => setShown(value), delay + duration + 150);
    return () => { cancelAnimationFrame(raf); clearTimeout(done); };
  }, [value, delay, reduced, valid]);
  if (!valid) return <>–</>;
  return <>{shown.toFixed(decimals)}</>;
}

function fmtDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

// A player who hasn't claimed their profile yet
function shownName(e) {
  return e.locked ? `(${e.display_name || 'Unclaimed player'})` : e.display_name;
}

function avatarText(e) {
  return e.locked ? '?' : initials(e.display_name);
}

function initials(name) {
  return (name || '?').split(/[\s,]+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
}

function moveLabel(ply, san) {
  return `${Math.ceil(ply / 2)}${ply % 2 ? '.' : '…'} ${san || ''}`;
}

function outcome(e) {
  if (!e.result) return '';
  if (e.result === '1/2-1/2') return 'Draw';
  return e.result === (e.colour === 'white' ? '1-0' : '0-1') ? 'Won' : 'Lost';
}

// One identity per leaderboard line, to find the same line in the previous round
function lineKey(award, e) {
  if (e.locked) return `locked:${e.rank}:${e.category || ''}`;
  return award === 'brilliant_move' ? `${e.game_id}:${e.ply}` : `${e.display_name}:${e.title || ''}`;
}

// The API lists Clean game as one line per game. It isn't a ranking: the page shows
// each player who played one, once, with how many, most clean games first. Unclaimed players can't be told
// apart, so their games stay as locked lines, counted at the end.
function cleanGamePlayers(rows) {
  const seen = new Map();
  const named = [];
  const locked = [];
  rows.forEach((e) => {
    if (e.locked) { locked.push(e); return; }
    const k = `${e.display_name}:${e.title || ''}`;
    if (seen.has(k)) { seen.get(k).clean_count += 1; return; }
    const p = { display_name: e.display_name, title: e.title, category: e.category, locked: false, clean_count: 1 };
    seen.set(k, p);
    named.push(p);
  });
  // Most clean games first; equal counts in name order
  named.sort((a, b) => b.clean_count - a.clean_count || a.display_name.localeCompare(b.display_name));
  // rank only keeps the locked lines apart; it is never shown
  return [...named, ...locked.map((e, i) => ({ display_name: e.display_name, category: e.category, locked: true, rank: i + 1 }))];
}

// Board data as the page shows it: Clean game turned into a list of players
function shownBoards(data) {
  if (!data?.boards) return null;
  return Object.fromEntries(Object.entries(data.boards).map(([a, board]) => [
    a,
    a === 'clean_game' ? Object.fromEntries(Object.entries(board).map(([k, rows]) => [k, cleanGamePlayers(rows || [])])) : board,
  ]));
}

function Trophy({ size = 56 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="lbx-trophy">
      <defs>
        <linearGradient id="lbx-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE29A" />
          <stop offset=".55" stopColor="#E8B64C" />
          <stop offset="1" stopColor="#B7802A" />
        </linearGradient>
      </defs>
      <path d="M18 8h28v14c0 9-6 16-14 16s-14-7-14-16V8z" fill="url(#lbx-gold)" />
      <path d="M18 12H9v4c0 7 5 12 11 12M46 12h9v4c0 7-5 12-11 12" fill="none" stroke="#E8B64C" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M28 38h8v8h-8z" fill="#C99536" />
      <path d="M20 46h24l2 8H18z" fill="url(#lbx-gold)" />
      <rect x="16" y="54" width="32" height="5" rx="2" fill="#1B7274" />
      <path d="M32 15l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4-3.9-3.8 5.4-.8z" fill="#FFF6D8" opacity=".9" />
    </svg>
  );
}

function Movement({ move }) {
  if (move === undefined) return null;
  if (move === 'new') return <span className="lbx-move lbx-move-new">NEW</span>;
  if (move === 0) return <span className="lbx-move lbx-move-same" aria-label="No change">–</span>;
  return move > 0
    ? <span className="lbx-move lbx-move-up" aria-label={`Up ${move}`}>▲{move}</span>
    : <span className="lbx-move lbx-move-down" aria-label={`Down ${-move}`}>▼{-move}</span>;
}

// How many brilliant moves the player found (older snapshots carry one line per move)
function brilliantCount(e) {
  return e.brilliant_count || e.brilliant_moves?.length || 1;
}

function Score({ award, e, delay }) {
  // Locked lines (player hasn't claimed their profile yet) come without a value
  if (e.value === null || e.value === undefined) {
    return <><b className="lbx-num">—</b><small>{e.locked ? 'not public yet' : 'no score'}</small></>;
  }
  if (award === 'best_game') {
    return <><b className="lbx-num"><CountUp value={e.value} decimals={1} delay={delay} /></b><small>score</small></>;
  }
  if (award === 'brilliant_move') {
    const n = brilliantCount(e);
    return <><b className="lbx-num"><CountUp value={n} delay={delay} /> !!</b><small>brilliant move{n === 1 ? '' : 's'}</small></>;
  }
  if (award === 'comeback') {
    return <><b className="lbx-num">Won</b><small>from a losing position</small></>;
  }
  return null;
}

function GameReplay({ slug, gameId }) {
  const { loading, data, error } = useJson(`/api/public/t/${slug}/games/${gameId}`);
  if (loading) return <div className="lbx-game">Loading game…</div>;
  if (error) return <div className="lbx-game">{error.message}</div>;
  const moves = data.pgn.split(/\n\n/).pop().trim();
  return (
    <div className="lbx-game">
      <div className="lbx-game-head">
        Round {data.round_no}, board {data.board_no} · {data.white.display_name} vs {data.black.display_name} · {data.result}
      </div>
      <p className="lbx-moves">{moves}</p>
    </div>
  );
}

// A public game is fetched for the full replay; otherwise the position
// snapshots that come with the leaderboard line are enough to show the moment.
function canShowMoment(e) {
  return !!(e && !e.locked && (e.replay || e.positions?.brilliant));
}

// Full-screen "instant replay" of one brilliant move. A public game is fetched
// only when the line carries no position snapshot of its own.
function ReplayOverlay({ slug, entry, tv, tournament, onDone }) {
  const needGame = !entry.positions?.brilliant && entry.replay;
  const { loading, data, error } = useJson(needGame ? `/api/public/t/${slug}/games/${entry.game_id}` : null);
  const reduced = useReducedMotion();
  useEffect(() => { if (error) onDone(); }, [error, onDone]);
  if (loading || error) return null;
  return (
    <Suspense fallback={null}>
      <BrilliantReplay key={`${entry.game_id}-${entry.ply}`} entry={entry} game={data || null} moveLabel={moveLabel}
                       onDone={onDone} reduced={reduced} tv={tv} tournament={tournament} />
    </Suspense>
  );
}

const MEDALS = { 1: 'gold', 2: 'silver', 3: 'bronze' };

function Podium({ award, top, moves, onPick }) {
  const pickable = (e) => e.replay || (award === 'brilliant_move' && canShowMoment(e));
  // Second, first, third: the winner stands in the middle
  const order = [top[1], top[0], top[2]].filter(Boolean);
  return (
    <div className="lbx-podium">
      {order.map((e) => {
        const place = top.indexOf(e) + 1;
        return (
          <button type="button" key={lineKey(award, e)} className={`lbx-step lbx-step-${place}`}
                  onClick={() => pickable(e) && onPick(e)} disabled={!pickable(e)}
                  style={{ '--d': `${(3 - place) * 140}ms`, gridColumn: { 1: 2, 2: 1, 3: 3 }[place] }}>
            {place === 1 && <Trophy size={44} />}
            <span className={`lbx-avatar lbx-${MEDALS[place]}`}>{avatarText(e)}</span>
            <span className={'lbx-pname' + (e.locked ? ' lbx-locked' : '')}>{e.title && <em>{e.title}</em>}{shownName(e)}</span>
            <span className="lbx-pmeta">{e.category || ''} <Movement move={moves[lineKey(award, e)]} /></span>
            <span className="lbx-pscore"><Score award={award} e={e} delay={(3 - place) * 140 + 300} /></span>
            <span className={`lbx-block lbx-${MEDALS[place]}`}><span>{place}</span></span>
          </button>
        );
      })}
    </div>
  );
}

// Category boards (U11, Women, rating bands…) in a fixed reading order:
// age categories youngest first, then girls' categories, Women, rating bands
function groupOrder(g, bandIndex) {
  const k = g.key;
  if (k === 'overall') return [-1, 0];
  const age = parseInt((k.match(/\d+/) || ['999'])[0], 10);
  if (k.startsWith('cat:U')) return [0, age];
  if (k.startsWith('cat:F')) return [1, age];
  if (k.startsWith('cat:')) return [2, age];
  if (k === 'women') return [3, 0];
  if (k.startsWith('band:')) return [4, bandIndex];
  return [5, 0];
}

function sortGroups(groups) {
  const keyed = groups.map((g, i) => ({ g, o: groupOrder(g, i) }));
  keyed.sort((a, b) => a.o[0] - b.o[0] || a.o[1] - b.o[1] || a.g.label.localeCompare(b.g.label));
  return keyed.map((x) => x.g);
}

// A plain score for the compact category cards (no count-up: there can be dozens)
function shortScore(award, e) {
  if (e.value === null || e.value === undefined) return '—';
  if (award === 'best_game') return Number(e.value).toFixed(1);
  if (award === 'brilliant_move') return `${brilliantCount(e)} !!`;
  if (award === 'comeback') return 'Won';
  return '';
}

function CategoryGrid({ award, groups, prevBoard, onInteract, onWatch, tv, title = 'Every category' }) {
  const [open, setOpen] = useState({});
  const [page, setPage] = useState(0);
  const filled = groups.filter((g) => g.rows.length > 0);
  const pages = tv ? Math.max(1, Math.ceil(filled.length / TV_CATS_PER_PAGE)) : 1;
  useEffect(() => {
    if (!tv || pages < 2) return undefined;
    const id = setInterval(() => setPage((p) => (p + 1) % pages), TV_PAGE_MS);
    return () => clearInterval(id);
  }, [tv, pages]);
  if (!filled.length) return null;
  const shown = tv ? filled.slice((page % pages) * TV_CATS_PER_PAGE, (page % pages + 1) * TV_CATS_PER_PAGE) : filled;

  return (
    <section className="lbx-cats" aria-label={title}>
      <div className="lbx-cats-head">
        <div>
          <h3 className="lbx-cats-title">{title}</h3>
          {!tv && <p className="lbx-blurb">Each age group, Women and rating group has its own board.</p>}
        </div>
        {tv && pages > 1 && (
          <span className="lbx-cat-pages" aria-label={`Page ${(page % pages) + 1} of ${pages}`}>
            {Array.from({ length: pages }, (_, i) => <span key={i} className={i === page % pages ? 'on' : ''} />)}
          </span>
        )}
      </div>
      <div className="lbx-cat-grid">
        {shown.map((g) => {
          const expanded = !tv && !!open[g.key];
          const before = {};
          (prevBoard?.[g.key] || []).forEach((e) => { before[lineKey(award, e)] = e.rank; });
          return (
            <article key={g.key} className="lbx-cat">
              <header className="lbx-cat-head">
                <h4>{g.label}</h4>
                <span>{g.rows.length} ranked</span>
              </header>
              <ol className="lbx-cat-list">
                {(expanded ? g.rows : g.rows.slice(0, CAT_TOP)).map((e) => {
                  const k = lineKey(award, e);
                  const move = prevBoard && !e.locked ? (before[k] === undefined ? 'new' : before[k] - e.rank) : undefined;
                  return (
                    <li key={k} className="lbx-cat-row">
                      <span className={'lbx-cat-rank' + (e.rank <= 3 ? ` lbx-${MEDALS[e.rank]}` : '')}>{e.rank}</span>
                      <span className="lbx-who">
                        <span className={'lbx-cat-name' + (e.locked ? ' lbx-locked' : '')}>{e.title && <em>{e.title}</em>}{shownName(e)}<Movement move={move} /></span>
                        <span className="lbx-rmeta">
                          {e.locked ? 'Not public yet' : [e.category, e.round_no && `Round ${e.round_no}`].filter(Boolean).join(' · ')}
                        </span>
                      </span>
                      <b className={'lbx-cat-score' + (e.rank === 1 ? ' first' : '')}>{shortScore(award, e)}</b>
                      {onWatch && !tv && canShowMoment(e) && (
                        <button type="button" className="lbx-view" onClick={() => onWatch(e)}>See move</button>
                      )}
                    </li>
                  );
                })}
              </ol>
              {!tv && g.rows.length > CAT_TOP && (
                <button type="button" className="lbx-cat-more" aria-expanded={expanded}
                        onClick={() => { setOpen((o) => ({ ...o, [g.key]: !expanded })); onInteract(); }}>
                  {expanded ? `Show top ${CAT_TOP}` : `See all ${g.rows.length}`}
                </button>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

function Slide({ award, rows, main = 'open', top = null, slug, moves, categories = [], prevBoard, onInteract, onWatch, tv }) {
  const [picked, setPicked] = useState(null);
  const meta = AWARDS[award];
  const brilliant = award === 'brilliant_move';
  // top: the highest-ranked brilliant move that can be replayed, from Open or a category
  // Open on one side, every category on the other (wide screens and the TV)
  const split = categories.some((g) => g.rows.length > 0);
  const pick = (e) => {
    onInteract();
    if (brilliant) onWatch(e);
    else setPicked(e);
  };
  return (
    <div className="lbx-slide" key={award}>
      <div className="lbx-slide-head">
        <div>
          <div className="lbx-kicker">Award</div>
          <h2 className="lbx-title">{meta.title}</h2>
          <p className="lbx-blurb">{meta.blurb}</p>
        </div>
        <div className="lbx-head-side">
          {top && !tv && (
            <button type="button" className="lbx-watch" onClick={() => pick(top)}>
              <span aria-hidden="true">▶</span> Watch the top brilliant move
            </button>
          )}
          {main === 'overall'
            ? <span className="lbx-open-tag">Overall · every player</span>
            : split && <span className="lbx-open-tag">Open</span>}
        </div>
      </div>

      <div className={split ? 'lbx-split' : 'lbx-single'}>
      <div className="lbx-split-main">
      {rows.length === 0 && (
        <div className="lbx-empty">
          <Trophy size={64} />
          <p>{split
            ? `Nothing on the ${main === 'overall' ? 'Overall' : 'Open'} board yet. See the category boards.`
            : "No one has taken this trophy yet. It's still up for grabs."}</p>
        </div>
      )}

      {rows.length > 0 && (
        <>
          <Podium award={award} top={rows.slice(0, 3)} moves={moves} onPick={pick} />
          {rows.length > 3 && (
            <ol className="lbx-rows" start={4}>
              {rows.slice(3, tv ? 3 + TV_ROWS : undefined).map((e, i) => (
                <li key={lineKey(award, e)} className="lbx-row" style={{ '--d': `${500 + i * 90}ms` }}>
                  <span className="lbx-rank">{e.rank}{e.tie && <sup title="Tied">=</sup>}</span>
                  <span className="lbx-avatar lbx-plain">{avatarText(e)}</span>
                  <span className="lbx-who">
                    <span className={'lbx-rname' + (e.locked ? ' lbx-locked' : '')}>{e.title && <em>{e.title}</em>}{shownName(e)} <Movement move={moves[lineKey(award, e)]} /></span>
                    <span className="lbx-rmeta">
                      {e.locked
                        ? 'Hasn’t linked a Kibitzz profile yet'
                        : <>{e.category ? `${e.category} · ` : ''}Round {e.round_no} · {outcome(e)}{e.opponent ? ` vs ${e.opponent}` : ''}</>}
                    </span>
                  </span>
                  <span className="lbx-rscore"><Score award={award} e={e} delay={600 + i * 90} /></span>
                  {(e.replay || (brilliant && canShowMoment(e))) && (
                    <button type="button" className="lbx-view" onClick={() => pick(e)}>{brilliant ? 'See move' : 'Game'}</button>
                  )}
                </li>
              ))}
            </ol>
          )}
        </>
      )}
      </div>

      {split && (
        <div className="lbx-split-side">
          <CategoryGrid award={award} groups={categories} prevBoard={prevBoard} onInteract={onInteract} tv={tv}
                        onWatch={brilliant ? pick : null} />
        </div>
      )}
      </div>

      {brilliant && (rows.length > 0 || split) && !top && !tv && (
        <p className="lbx-moment-private">The positions are shown once both players have agreed to make their game public.</p>
      )}

      {picked && !brilliant && (
        <div className="lbx-picked">
          <button type="button" className="lbx-close" onClick={() => setPicked(null)} aria-label="Close game">×</button>
          <GameReplay slug={slug} gameId={picked.game_id} />
        </div>
      )}
    </div>
  );
}

// Players grouped by how many clean games they have, most first: [[3, [...]], [2, [...]], …]
function tiersOf(players) {
  const tiers = new Map();
  players.forEach((e) => {
    if (!tiers.has(e.clean_count)) tiers.set(e.clean_count, []);
    tiers.get(e.clean_count).push(e);
  });
  return [...tiers.entries()].sort((a, b) => b[0] - a[0]);
}

// Clean game: everyone who played one, most clean games first. No ranks, no games.
const TV_CLEAN_NAMES = 24;

function CleanRoll({ rows, main = 'open', categories = [], onInteract, tv }) {
  const [group, setGroup] = useState('');
  const meta = AWARDS.clean_game;
  const filled = categories.filter((g) => g.rows.length);
  const list = group ? (filled.find((g) => g.key === group)?.rows || []) : rows;
  const named = list.filter((e) => !e.locked);
  const unclaimed = list.length - named.length;
  const shown = tv ? named.slice(0, TV_CLEAN_NAMES) : named;
  const more = named.length - shown.length;

  return (
    <div className="lbx-slide" key="clean_game">
      <div className="lbx-slide-head">
        <div>
          <div className="lbx-kicker">Award</div>
          <h2 className="lbx-title">{meta.title}</h2>
          <p className="lbx-blurb">{meta.blurb}</p>
        </div>
        <div className="lbx-head-side">
          {main === 'overall' && <span className="lbx-open-tag">Overall · every player</span>}
        </div>
      </div>
      {!tv && filled.length > 0 && (
        <div className="lbx-controls lbx-acad-controls">
          <select value={group} onChange={(e) => { onInteract(); setGroup(e.target.value); }} aria-label="Category">
            <option value="">{main === 'overall' ? 'Overall' : 'Open'}</option>
            {filled.map((g) => <option key={g.key} value={g.key}>{g.label}</option>)}
          </select>
        </div>
      )}
      {list.length === 0 ? (
        <div className="lbx-empty"><Trophy size={64} /><p>No clean games yet. Still up for grabs.</p></div>
      ) : (
        <>
          <div className="lbx-tiers">
            {tiersOf(shown).map(([n, people], t) => (
              <div key={n} className={'lbx-tier' + (t === 0 ? ' top' : '')} style={{ '--d': `${t * 120}ms` }}>
                <div className="lbx-tier-count">
                  <b>{n}</b>
                  <small>clean game{n === 1 ? '' : 's'}</small>
                </div>
                <ul className="lbx-roll">
                  {people.map((e, i) => (
                    <li key={lineKey('clean_game', e)} className="lbx-roll-item" style={{ '--d': `${t * 120 + Math.min(i, 20) * 35}ms` }}>
                      <span className="lbx-roll-avatar">{avatarText(e)}</span>
                      <span className="lbx-roll-text">
                        <span className="lbx-roll-name">{e.title && <em>{e.title}</em>}{e.display_name}</span>
                        <span className="lbx-roll-cat">{e.category || 'Open'}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {(more > 0 || unclaimed > 0) && (
            <p className="lbx-roll-more">
              {[more > 0 && `and ${more} more`, unclaimed > 0 && `${unclaimed} clean game${unclaimed === 1 ? '' : 's'} by players who haven’t linked a Kibitzz profile yet`]
                .filter(Boolean).join(' · ')}
            </p>
          )}
        </>
      )}
    </div>
  );
}

// Live standings: the points table the backend reads from chess-results.
// Overall (every section merged) replaces the section / category tables when it is on.
const TV_STANDING_ROWS = 8;

function standingGroups(data) {
  const all = data?.boards || {};
  if (all.overall?.length) return [{ key: 'overall', label: 'Overall', rows: all.overall }];
  const labels = {};
  (data?.groups || []).forEach((g) => { labels[g.key] = g.label; });
  const groups = Object.keys(all)
    .filter((k) => k !== 'overall' && (all[k] || []).length)
    .map((k) => ({ key: k, label: labels[k] || (k === 'open' ? 'Open' : k.replace(/^(cat|band|section):/, '')), rows: all[k] }));
  const open = groups.filter((g) => g.key === 'open');
  return [...open, ...sortGroups(groups.filter((g) => g.key !== 'open'))];
}

// 4.5 -> 4½
function fmtPoints(v) {
  if (v === null || v === undefined || v === '') return '—';
  const n = Number(v);
  if (Number.isNaN(n)) return String(v);
  const whole = Math.floor(n);
  return n - whole === 0.5 ? `${whole || ''}½` : String(n);
}

function fmtTime(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

function StandingsSlide({ data, groups, onInteract, tv }) {
  const [pickedKey, setPickedKey] = useState(null);
  const [page, setPage] = useState(0);
  // On the TV every table gets its turn
  useEffect(() => {
    if (!tv || groups.length < 2) return undefined;
    const id = setInterval(() => setPage((p) => (p + 1) % groups.length), TV_PAGE_MS);
    return () => clearInterval(id);
  }, [tv, groups.length]);
  const group = tv
    ? groups[page % groups.length]
    : groups.find((g) => g.key === pickedKey) || groups[0];
  const tbLabels = (data?.tiebreak_labels || []).slice(0, tv ? 1 : 3);
  const rows = (group?.rows || []).slice(0, tv ? TV_STANDING_ROWS : undefined);
  const updated = fmtTime(data?.updated_at);

  return (
    <div className="lbx-slide" key="standings">
      <div className="lbx-slide-head">
        <div>
          <div className="lbx-kicker"><span className="lbx-live-dot" aria-hidden="true" /> Live · from chess-results</div>
          <h2 className="lbx-title">
            Standings{tv && group && group.key !== 'overall' && <span className="lbx-stand-section"> · {group.label}</span>}
          </h2>
          <p className="lbx-blurb">
            {data?.round_no ? `After round ${data.round_no}` : 'Current standings'}
            {updated && ` · updated ${updated}`}
            {!tv && data?.source_url && <> · <a href={data.source_url} target="_blank" rel="noreferrer">chess-results</a></>}
          </p>
        </div>
        <div className="lbx-head-side">
          {group?.key === 'overall' && <span className="lbx-open-tag">Overall · every player</span>}
        </div>
      </div>
      {!tv && groups.length > 1 && (
        <div className="lbx-seg lbx-stand-groups" role="group" aria-label="Section">
          {groups.map((g) => (
            <button key={g.key} type="button" aria-pressed={g.key === group?.key} className={g.key === group?.key ? 'on' : ''}
                    onClick={() => { onInteract(); setPickedKey(g.key); }}>
              {g.label}
            </button>
          ))}
        </div>
      )}
      {rows.length === 0 ? (
        <div className="lbx-empty"><Trophy size={64} /><p>No standings yet.</p></div>
      ) : (
        <div className={'lbx-acad-scroll' + (tv ? '' : ' lbx-stand-scroll')}>
          <table className="lbx-acad-table lbx-stand-table">
            <thead>
              <tr>
                <th>Rk</th>
                <th className="l">Player</th>
                <th>Rtg</th>
                <th>Pts</th>
                {tbLabels.map((l) => <th key={l}>{l}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((e, i) => (
                <tr key={`${e.start_no ?? ''}-${e.name}-${i}`} style={{ '--d': `${Math.min(i, 20) * 40}ms` }}>
                  <td><span className={'lbx-cat-rank' + (e.rank <= 3 ? ` lbx-${MEDALS[e.rank]}` : '')}>{e.rank ?? i + 1}</span></td>
                  <td className="l">
                    <span className="lbx-stand-name">{e.title && <em>{e.title}</em>}{e.name}</span>
                    {!tv && (e.club || e.category) && (
                      <span className="lbx-stand-meta">{[e.category, e.club].filter(Boolean).join(' · ')}</span>
                    )}
                  </td>
                  <td>{e.rating || '—'}</td>
                  <td className="lbx-stand-pts">{fmtPoints(e.points)}</td>
                  {tbLabels.map((l, j) => <td key={l}>{e.tiebreaks?.[j] ?? '—'}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// The Academies slide: academy / school standings from players' points.
// Only in the carousel once an organiser allows it in the admin.
const ACADEMY_SORTS = [['total_points', 'Total points'], ['avg_points', 'Avg points'], ['top_n_points', 'Top-N points']];
const TV_ACADEMY_ROWS = 8;

function academyPath(slug, { category = '', sortBy = 'total_points', topN = 4 } = {}) {
  const qs = new URLSearchParams({ sort_by: sortBy });
  if (category) qs.set('category', category);
  if (sortBy === 'top_n_points' && Number(topN) > 0) qs.set('top_n_players', String(Number(topN)));
  return `/api/public/t/${slug}/academies/leaderboard?${qs}`;
}

function AcademySlide({ slug, initial, onInteract, tv }) {
  const [category, setCategory] = useState('');
  const [sortBy, setSortBy] = useState('total_points');
  const [topN, setTopN] = useState(4);
  const filtered = category || sortBy !== 'total_points';
  // The page already holds the default view; only fetch again once a filter changes
  const own = useJson(filtered ? academyPath(slug, { category, sortBy, topN }) : null, REFRESH_MS);
  const data = filtered ? own.data : initial;
  const rows = (data?.academies || []).slice(0, tv ? TV_ACADEMY_ROWS : undefined);
  const categories = initial?.categories || [];
  const num = (v, d = 1) => (v === null || v === undefined ? '—' : Number.isInteger(Number(v)) ? String(Number(v)) : Number(v).toFixed(d));
  const change = (fn) => (e) => { onInteract(); fn(e.target.value); };

  return (
    <div className="lbx-slide" key="academies">
      <div className="lbx-slide-head">
        <div>
          <div className="lbx-kicker">Academies &amp; schools</div>
          <h2 className="lbx-title">Top Academies</h2>
          <p className="lbx-blurb">Points scored by each academy's or school's players across the tournament.</p>
        </div>
      </div>
      {!tv && (
        <div className="lbx-controls lbx-acad-controls">
          <select value={category} onChange={change(setCategory)} aria-label="Category">
            <option value="">All categories</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={sortBy} onChange={change(setSortBy)} aria-label="Sort by">
            {ACADEMY_SORTS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </select>
          {sortBy === 'top_n_points' && (
            <label className="lbx-acad-topn">
              Top
              <input type="number" min={1} max={20} value={topN} onChange={change(setTopN)} aria-label="Top N players" />
              players
            </label>
          )}
        </div>
      )}
      {filtered && own.loading && !own.data ? (
        <p className="lbx-loading">Loading…</p>
      ) : rows.length === 0 ? (
        <div className="lbx-empty"><Trophy size={64} /><p>No academies in this category yet.</p></div>
      ) : (
        <div className="lbx-acad-scroll">
          <table className="lbx-acad-table">
            <thead>
              <tr>
                <th>Rank</th><th className="l">Academy / school</th><th>Students</th><th>Games</th>
                <th>Total pts</th><th>Avg pts</th><th>Top-{data?.top_n_players || 'N'} pts</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a, i) => (
                <tr key={a.academy} className={(a.rank ?? i + 1) === 1 ? 'first' : ''} style={{ '--d': `${200 + i * 70}ms` }}>
                  <td>{a.rank ?? i + 1}</td>
                  <td className="l"><b>{a.academy}</b></td>
                  <td>{a.student_count ?? '—'}</td>
                  <td>{a.games_played ?? '—'}</td>
                  <td>{num(a.total_points)}</td>
                  <td>{num(a.avg_points, 2)}</td>
                  <td>{num(a.top_n_points)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// Shown on the hall TV once per rotation: what Kibitzz is, and where to get it
function BrandSpot({ onDone }) {
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const id = setTimeout(() => done.current?.(), BRAND_MS);
    return () => clearTimeout(id);
  }, []);
  const steps = [
    ['1', 'Scan', 'Photograph your handwritten scoresheet'],
    ['2', 'Analyse', 'Stockfish checks every move of the game'],
    ['3', 'Learn', 'The critical moments, explained in plain English'],
  ];
  return (
    <div className="kb-spot" role="dialog" aria-label="About Kibitzz">
      <div className="kb-spot-inner">
        <div className="kb-brand">
          <img src={appLogo} alt="" className="kb-logo" />
          <span className="kb-word">Kibitzz</span>
        </div>
        <div className="kb-eyebrow">Scan · Review · Improve</div>
        <h2 className="kb-h">Turn handwritten chess scoresheets into <span>meaningful learning.</span></h2>
        <div className="kb-steps">
          {steps.map(([n, title, text], i) => (
            <div key={n} className="kb-step" style={{ '--d': `${400 + i * 180}ms` }}>
              <span className="kb-step-n">{n}</span>
              <b>{title}</b>
              <span>{text}</span>
            </div>
          ))}
        </div>
        <div className="kb-foot">
          <span>This Brilliancy Board is powered by Kibitzz</span>
          <div className="kb-stores">
            <span className="kb-store">
              <svg aria-hidden="true" viewBox="0 0 24 24" width="28" height="28" fill="#0E1A24"><path d="M16.37 12.6c-.03-2.6 2.12-3.85 2.22-3.91-1.21-1.77-3.09-2.01-3.76-2.04-1.6-.16-3.12.94-3.93.94-.81 0-2.06-.92-3.39-.89-1.74.03-3.35 1.01-4.25 2.57-1.81 3.14-.46 7.79 1.3 10.34.86 1.25 1.89 2.65 3.24 2.6 1.3-.05 1.79-.84 3.36-.84 1.57 0 2.01.84 3.38.81 1.4-.02 2.29-1.27 3.14-2.53.99-1.45 1.4-2.86 1.42-2.93-.03-.01-2.72-1.04-2.73-4.12zM13.8 5c.71-.86 1.19-2.06 1.06-3.25-1.02.04-2.26.68-3 1.54-.66.76-1.23 1.98-1.08 3.15 1.14.09 2.31-.58 3.02-1.44z" /></svg>
              <span><small>Download on the</small>App Store</span>
            </span>
            <span className="kb-store">
              <svg aria-hidden="true" viewBox="0 0 24 24" width="28" height="28" fill="none"><path d="M3.61 1.814A1.82 1.82 0 003 3.293v17.414a1.82 1.82 0 00.61 1.479l.078.066 9.767-9.767v-.23L3.688 1.749l-.078.065z" fill="#4285F4" /><path d="M16.711 15.74l-3.256-3.255v-.23l3.256-3.256.073.042 3.86 2.193c1.102.626 1.102 1.65 0 2.276l-3.86 2.193-.073.037z" fill="#FBBC04" /><path d="M16.784 15.703L13.455 12.37 3.61 22.186c.363.385.964.432 1.636.048l11.538-6.531z" fill="#EA4335" /><path d="M16.784 8.999L5.246 2.466C4.574 2.082 3.973 2.13 3.61 2.514L13.455 12.37l3.329-3.371z" fill="#34A853" /></svg>
              <span><small>Get it on</small>Google Play</span>
            </span>
          </div>
          <span className="kb-site">kibitzz.in</span>
        </div>
      </div>
    </div>
  );
}

// Round schedule from the organiser. Dates come as YYYY-MM-DD, times as HH:MM;
// anything missing reads TBD. Rounds already published are ticked, the next one marked.
function scheduleDate(iso) {
  const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return iso || 'TBD';
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
}

function RoundSchedule({ schedule, published }) {
  const rows = [...schedule].sort((a, b) => a.round_no - b.round_no);
  const done = new Set(published.map((r) => r.round_no));
  const next = rows.find((r) => !done.has(r.round_no))?.round_no;
  return (
    <section className="lbx-sched" aria-label="Round schedule">
      <h2 className="lbx-sched-title">Round schedule</h2>
      <ol className="lbx-sched-list">
        {rows.map((r) => {
          const state = done.has(r.round_no) ? 'done' : r.round_no === next ? 'next' : '';
          return (
            <li key={r.round_no} className={'lbx-sched-item' + (state ? ` ${state}` : '')}>
              <span className="lbx-sched-round">
                Round {r.round_no}
                {state === 'done' && <span className="lbx-sched-tag">Published</span>}
                {state === 'next' && <span className="lbx-sched-tag next">Next</span>}
              </span>
              <span className="lbx-sched-when">
                <b>{r.date ? scheduleDate(r.date) : 'TBD'}</b>
                <span>{r.time || 'TBD'}</span>
              </span>
              {r.note && <span className="lbx-sched-note">{r.note}</span>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Shell({ children, dark, tv }) {
  useEffect(() => { window.scrollTo(0, 0); }, []);
  // The hall TV gets the board alone: no site menu or footer
  if (tv) return <main className="lbx-page lbx-tv">{children}</main>;
  // The page fills the screen, so a short list never leaves the footer floating mid-page
  return (
    <div className="lb-shell">
      <Navbar />
      <main className={dark ? 'lbx-page' : 'lb-main'}>{children}</main>
      <Footer />
    </div>
  );
}

function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen?.();
  else document.documentElement.requestFullscreen?.().catch(() => {});
}

function Note({ children, tone }) {
  return <p className={'lb-note' + (tone ? ' lb-note-' + tone : '')}>{children}</p>;
}

// ── /leaderboards ────────────────────────────────────────────────────────────

export function LeaderboardIndex() {
  const { loading, data, error } = useJson('/api/public/tournaments');
  useEffect(() => { document.title = 'Tournament leaderboards | Kibitzz'; }, []);
  // The API should leave hidden tournaments out; this also drops any still marked hidden
  const tournaments = (data?.tournaments || []).filter((t) => t.listed !== false);

  return (
    <Shell>
      <div className="lb-eyebrow">Brilliancy Board</div>
      <h1 className="lb-h1">Tournament leaderboards</h1>
      <p className="lb-lead">
        The best games, brilliant moves and comebacks from tournaments on Kibitzz, analysed by Stockfish.
      </p>
      {loading && <Note>Loading tournaments…</Note>}
      {error && <Note tone="bad">Couldn't load the leaderboards. {error.message}</Note>}
      {data && tournaments.length === 0 && <Note>No leaderboards have been published yet.</Note>}
      {data && tournaments.length > 0 && (
        <ul className="lb-list">
          {tournaments.map((t) => (
            <li key={t.slug}>
              <Link to={'/leaderboards/' + t.slug} className="lb-tournament">
                <Trophy size={40} />
                <div style={{ flex: 1 }}>
                  <div className="lb-tournament-name">{t.name}</div>
                  <div className="lb-muted">
                    After round {t.latest_round} · published {fmtDate(t.published_at)}
                    {t.status === 'finished' && ' · final'}
                  </div>
                </div>
                <span className="lb-arrow">View &rarr;</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Shell>
  );
}

// ── /leaderboards/:slug ──────────────────────────────────────────────────────

export function LeaderboardPage() {
  const { slug } = useParams();
  const [params] = useSearchParams();
  const tv = params.get('tv') === '1';
  const info = useJson(`/api/public/t/${slug}`, REFRESH_MS);
  const rounds = info.data?.published_rounds || [];
  const [round, setRound] = useState(null);
  const [scope, setScope] = useState('cumulative');
  const current = round ?? (rounds.length ? rounds[rounds.length - 1].round_no : null);
  const previous = rounds.filter((r) => r.round_no < (current || 0)).pop()?.round_no;
  const board = useJson(current ? `/api/public/t/${slug}/leaderboard?round=${current}&scope=${scope}` : null, REFRESH_MS);
  // Movement arrows compare the standings with the previous published round
  const prev = useJson(current && previous && scope === 'cumulative'
    ? `/api/public/t/${slug}/leaderboard?round=${previous}&scope=cumulative` : null, REFRESH_MS);

  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovering, setHovering] = useState(false);
  // The full-screen brilliant replay: { entry, auto } — auto ones move the rotation on when they end
  const [replay, setReplay] = useState(null);
  const [brand, setBrand] = useState(false);
  const shown = useRef(0);
  const reduced = useReducedMotion();
  const touchX = useRef(null);

  useEffect(() => {
    if (info.data) document.title = `${info.data.name} leaderboard | Kibitzz`;
  }, [info.data]);

  const content = board.data;
  const boards = useMemo(() => shownBoards(content), [content]);
  const prevBoards = useMemo(() => shownBoards(prev.data), [prev.data]);
  // Academies join the carousel only when the organiser allowed it and some players have one
  // Live standings: the backend answers only when the organiser turned them on
  const standings = useJson(`/api/public/t/${slug}/standings`, REFRESH_MS);
  const standingsGroups = useMemo(() => (standings.error ? [] : standingGroups(standings.data)), [standings.data, standings.error]);
  const standingsRows = useMemo(() => standingsGroups[0]?.rows || [], [standingsGroups]);
  const academiesOn = info.data?.show_academies === true;
  const academies = useJson(academiesOn ? academyPath(slug) : null, REFRESH_MS);
  const academyRows = useMemo(() => (academiesOn && academies.data?.academies) || [], [academiesOn, academies.data]);
  const awards = useMemo(() => {
    const list = content ? Object.keys(AWARDS).filter((a) => boards[a]) : [];
    return [
      // On the TV every standings section (Open, U10, Women…) is its own slide
      ...(standingsRows.length ? (tv ? standingsGroups.map((g) => `standings:${g.key}`) : ['standings']) : []),
      ...list,
      ...(content && academyRows.length ? ['academies'] : []),
    ];
  }, [content, boards, academyRows, standingsRows, standingsGroups, tv]);
  const standingsGroupOf = useCallback((a) => standingsGroups.find((g) => `standings:${g.key}` === a), [standingsGroups]);
  // The main board of every award is Overall when it has lines (it already holds the
  // Open players), otherwise Open; every other group key becomes a category card
  const mainKey = useCallback((a) => (boards?.[a]?.overall?.length ? 'overall' : 'open'), [boards]);
  const rowsFor = useCallback((a) => (boards?.[a]?.[mainKey(a)]) || [], [boards, mainKey]);
  const categoriesFor = useCallback((a) => {
    const board = boards?.[a];
    if (!board) return [];
    const labels = {};
    (content.groups || []).forEach((g) => { labels[g.key] = g.label; });
    // Overall replaces every other board of the award: Open and the categories alike
    if (mainKey(a) === 'overall') return [];
    const groups = Object.keys(board)
      // An empty Overall is left out rather than shown as an empty card
      .filter((k) => k !== 'open' && k !== 'overall')
      .map((k) => ({ key: k, label: labels[k] || k.replace(/^(cat|band):/, ''), rows: board[k] || [] }));
    return groups.some((g) => g.rows.length) ? sortGroups(groups) : [];
  }, [content, boards, mainKey]);
  // Every line of an award, Open first then the category boards, each line once.
  // A brilliant move can sit only on a category board (e.g. U11) and not in Open;
  // it still counts for the tab and can still be replayed.
  const entriesFor = useCallback((a) => {
    if (a === 'academies') return academyRows;
    if (a === 'standings') return standingsRows;
    if (a.startsWith('standings:')) return standingsGroupOf(a)?.rows || [];
    const seen = new Set();
    return [rowsFor(a), ...categoriesFor(a).map((g) => g.rows)].flat().filter((e) => {
      // Locked lines carry no game or move, so they can't be matched across boards
      if (a === 'brilliant_move' && !e.game_id) return true;
      const k = lineKey(a, e);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }, [rowsFor, categoriesFor, academyRows, standingsRows, standingsGroupOf]);
  // The brilliant move to replay: the best in Open, else the best from a category
  const momentFor = useCallback((a) => (a === 'brilliant_move' ? entriesFor(a).find(canShowMoment) || null : null), [entriesFor]);

  const active = awards.length ? awards[index % awards.length] : null;
  // On the TV a resting mouse must not freeze the rotation
  const running = playing && (tv || !hovering) && awards.length > 1 && !replay && !brand;
  const catPages = active ? Math.ceil(categoriesFor(active).filter((g) => g.rows.length).length / TV_CATS_PER_PAGE) : 0;
  const pages = active === 'standings' ? standingsGroups.length : active?.startsWith('standings:') ? 1 : catPages;
  const slideMs = tv ? Math.max(TV_SLIDE_MS, pages * TV_PAGE_MS) : SLIDE_MS;

  const go = useCallback((step) => {
    if (!awards.length) return;
    setIndex((i) => {
      // Skip empty awards while rotating, unless everything is empty
      for (let k = 1; k <= awards.length; k += 1) {
        const n = (((i + step * k) % awards.length) + awards.length) % awards.length;
        if (entriesFor(awards[n]).length || k === awards.length) return n;
      }
      return i;
    });
  }, [awards, entriesFor]);

  // Next slide; on the TV, once every full rotation, the Kibitzz spot comes first
  const advance = useCallback(() => {
    shown.current += 1;
    // On the TV, the Kibitzz spot closes each full rotation
    if (tv && awards.length && shown.current % awards.length === 0) setBrand(true);
    else go(1);
  }, [tv, awards.length, go]);

  useEffect(() => {
    if (!running) return undefined;
    const id = setTimeout(() => {
      // After the brilliant leaderboard has had its time, play the top move full screen
      const top = momentFor(active);
      if (top) setReplay({ entry: top, auto: true });
      else advance();
    }, slideMs);
    return () => clearTimeout(id);
  }, [running, index, advance, slideMs, active, momentFor]);

  const endReplay = useCallback(() => {
    if (replay?.auto) advance();
    setReplay(null);
  }, [replay, advance]);

  const endBrand = useCallback(() => {
    setBrand(false);
    go(1);
  }, [go]);

  useEffect(() => { setIndex(0); }, [current, scope]);

  const moves = useMemo(() => {
    if (!prev.data || !content || !active) return {};
    const before = {};
    const prevBoard = prevBoards?.[active];
    // Compare like with like: a round published before Overall existed has no ranks to compare
    const prevRows = prevBoard?.[mainKey(active)];
    if (!prevRows) return {};
    prevRows.forEach((e) => { before[lineKey(active, e)] = e.rank; });
    const out = {};
    rowsFor(active).forEach((e) => {
      const k = lineKey(active, e);
      out[k] = before[k] === undefined ? 'new' : before[k] - e.rank;
    });
    return out;
  }, [prev.data, prevBoards, content, active, rowsFor, mainKey]);

  if (info.loading) return <Shell dark tv={tv}><div className="lbx-wrap"><p className="lbx-loading">Loading…</p></div></Shell>;
  if (info.error) {
    return (
      <Shell>
        <Note tone="bad">{info.error.status === 404 ? 'This tournament was not found.' : info.error.message}</Note>
        <Link to="/leaderboards" className="lb-link">&larr; All leaderboards</Link>
      </Shell>
    );
  }

  const t = info.data;
  const pick = (i) => { setIndex(i); setPlaying(false); };

  return (
    <Shell dark tv={tv}>
      <div className="lbx-wrap">
        {!tv && (
          <div className="lbx-topbar">
            <Link to="/leaderboards" className="lbx-back">&larr; All leaderboards</Link>
            <Link to={`/leaderboards/${slug}?tv=1`} className="lbx-tvlink">Open TV mode</Link>
          </div>
        )}
        <header className="lbx-hero">
          <Trophy size={72} />
          <div className="lbx-hero-text">
            <div className="lbx-kicker">Kibitzz Brilliancy Board</div>
            <h1 className="lbx-h1">{t.name}</h1>
            <p className="lbx-sub">
              {t.status === 'finished' ? 'Final standings' : 'Live from the tournament hall'}
              {tv && current && <> · after round <b>{current}</b></>}
              {!tv && t.chess_results_url && <> · <a href={t.chess_results_url} target="_blank" rel="noreferrer">chess-results</a></>}
            </p>
          </div>
          {tv && (
            <div className="lbx-tv-follow">
              <div className="lbx-tv-follow-text">
                <b>Scan to follow live</b>
                <span>Every category, on your phone</span>
                <button type="button" className="lbx-tv-fs" onClick={toggleFullscreen}>Full screen</button>
              </div>
              <div className="lbx-qr">
                <QRCodeSVG value={`${PUBLIC_SITE}/leaderboards/${slug}`} size={256} level="M" marginSize={0}
                           bgColor="#FFFFFF" fgColor="#0E1A24" title="Scan to open this leaderboard" />
              </div>
            </div>
          )}
        </header>

        {t.prizes.some((p) => AWARDS[p.award]) && (
          <div className="lbx-prizes">
            {t.prizes.filter((p) => AWARDS[p.award]).map((p) => (
              <div key={`${p.award}-${p.group || ''}`} className="lbx-prize">
                <Trophy size={28} />
                <span>
                  <small>{AWARDS[p.award]?.title || p.award.replace(/_/g, ' ')}{p.group ? ` · ${p.group}` : ''}</small>
                  <b>{p.winner.title && <em>{p.winner.title}</em>}{p.winner.display_name}</b>
                </span>
              </div>
            ))}
          </div>
        )}

        {!tv && t.schedule?.length > 0 && <RoundSchedule schedule={t.schedule} published={rounds} />}

        {rounds.length === 0 && !standingsRows.length ? (
          <div className="lbx-stage"><div className="lbx-empty"><Trophy size={64} /><p>The first leaderboard hasn't been published yet.</p></div></div>
        ) : (
          <>
            {!tv && rounds.length > 0 && <div className="lbx-controls">
              <select value={current} onChange={(e) => setRound(Number(e.target.value))} aria-label="Round">
                {rounds.map((r) => <option key={r.round_no} value={r.round_no}>Round {r.round_no}</option>)}
              </select>
              <div className="lbx-seg" role="group" aria-label="Standings">
                {[['cumulative', `Up to round ${current}`], ['round', `Round ${current} only`]].map(([k, label]) => (
                  <button key={k} type="button" aria-pressed={scope === k} className={scope === k ? 'on' : ''} onClick={() => setScope(k)}>
                    {label}
                  </button>
                ))}
              </div>
            </div>}

            {board.error && <Note tone="bad">{board.error.message}</Note>}
            {board.loading && !content && !active && <div className="lbx-stage"><p className="lbx-loading">Loading leaderboard…</p></div>}
            {content && !active && <div className="lbx-stage"><p className="lbx-loading">No awards are being shown right now.</p></div>}
            {active && (
              <section
                className="lbx-stage"
                aria-roledescription="carousel"
                aria-label="Awards"
                onMouseEnter={() => setHovering(true)}
                onMouseLeave={() => setHovering(false)}
                onFocus={() => setHovering(true)}
                onBlur={() => setHovering(false)}
                onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
                onTouchEnd={(e) => {
                  const dx = e.changedTouches[0].clientX - (touchX.current ?? e.changedTouches[0].clientX);
                  if (Math.abs(dx) > 50) { go(dx < 0 ? 1 : -1); setPlaying(false); }
                }}
              >
                <div className="lbx-tabs" role="tablist">
                  {awards.map((a, i) => {
                    // On the TV the standings sections share one tab that follows the section shown
                    const section = a.startsWith('standings:');
                    const shownSection = active.startsWith('standings:') ? active : awards.find((x) => x.startsWith('standings:'));
                    if (section && a !== shownSection) return null;
                    return (
                    <button key={section ? 'standings-sections' : a} type="button" role="tab" aria-selected={a === active}
                            className={'lbx-tab' + (a === active ? ' on' : '') + (entriesFor(a).length ? '' : ' empty')}
                            onClick={() => pick(i)}>
                      {AWARDS[a]?.short || { academies: 'Academies', standings: 'Standings' }[a]
                        || (a === active ? `Standings · ${standingsGroupOf(a)?.label}` : 'Standings')}
                      <span className="lbx-count">{entriesFor(a).length}</span>
                      {a === active && (
                        <span key={`${index}-${running}`} className={'lbx-progress' + (running && !reduced ? ' run' : '')}
                              style={{ animationDuration: `${slideMs}ms` }} />
                      )}
                    </button>
                    );
                  })}
                  <span className="lbx-tabs-spacer" />
                  <button type="button" className="lbx-icon" onClick={() => { go(-1); setPlaying(false); }} aria-label="Previous award">‹</button>
                  <button type="button" className="lbx-icon" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause rotation' : 'Play rotation'}>
                    {playing ? '❚❚' : '▶'}
                  </button>
                  <button type="button" className="lbx-icon" onClick={() => { go(1); setPlaying(false); }} aria-label="Next award">›</button>
                </div>

                {active.startsWith('standings') ? (
                  <StandingsSlide key={active} data={standings.data} tv={tv}
                                  groups={active === 'standings' ? standingsGroups : [standingsGroupOf(active)].filter(Boolean)}
                                  onInteract={tv ? () => {} : () => setPlaying(false)} />
                ) : active === 'clean_game' ? (
                  <CleanRoll key={`clean_game-${current}-${scope}`} rows={rowsFor(active)} main={mainKey(active)}
                             categories={categoriesFor(active)} tv={tv}
                             onInteract={tv ? () => {} : () => setPlaying(false)} />
                ) : active === 'academies' ? (
                  <AcademySlide key="academies" slug={slug} initial={academies.data} tv={tv}
                                onInteract={tv ? () => {} : () => setPlaying(false)} />
                ) : (
                <Slide
                  key={`${active}-${current}-${scope}`}
                  award={active}
                  slug={slug}
                  rows={rowsFor(active)}
                  main={mainKey(active)}
                  top={momentFor(active)}
                  moves={moves}
                  categories={categoriesFor(active)}
                  prevBoard={prevBoards?.[active]}
                  onInteract={tv ? () => {} : () => setPlaying(false)}
                  onWatch={(e) => setReplay({ entry: e, auto: false })}
                  tv={tv}
                />
                )}
              </section>
            )}
            {replay && (
              <ReplayOverlay slug={slug} entry={replay.entry} tv={tv} tournament={t.name} onDone={endReplay} />
            )}
            {brand && <BrandSpot onDone={endBrand} />}
            {!tv && <p className="lbx-foot">
              {active === 'standings' ? (
                <>Standings are read from chess-results and refreshed every few minutes.</>
              ) : (
                <>
                  {content && <>Published {fmtDate(content.published_at)} · </>}
                  Only players who linked their profile in the Kibitzz app and agreed to be shown appear here.
                </>
              )}
            </p>}
          </>
        )}
      </div>
    </Shell>
  );
}
