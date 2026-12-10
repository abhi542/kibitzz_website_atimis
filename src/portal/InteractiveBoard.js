import { useCallback, useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import '../components/ChessBoard.css';

const GLYPH = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };
const FILES = 'abcdefgh';

export function InteractiveChessBoard({ fen, from, to, flipped = false, interactive = false, onMove }) {
  const [selected, setSelected] = useState(null);
  const [dragFrom, setDragFrom] = useState(null);

  useEffect(() => {
    setSelected(null);
    setDragFrom(null);
  }, [fen]);

  const legalTargets = useMemo(() => {
    if (!interactive || !selected) return new Set();
    try {
      const ch = new Chess(fen);
      return new Set(ch.moves({ square: selected, verbose: true }).map((m) => m.to));
    } catch {
      return new Set();
    }
  }, [fen, interactive, selected]);

  const squares = useMemo(() => {
    const rows = String(fen || '').split(' ')[0].split('/');
    const list = [];
    rows.forEach((row, r) => {
      let f = 0;
      [...row].forEach((c) => {
        const empty = Number(c);
        for (let i = 0; i < (empty || 1); i += 1) {
          const name = FILES[f] + (8 - r);
          list.push({ name, dark: (f + r) % 2 === 1, piece: empty ? null : c, file: f, rank: r });
          f += 1;
        }
      });
    });
    if (flipped) list.reverse();
    return list;
  }, [fen, flipped]);

  const attemptMove = useCallback(
    (fromSq, toSq) => {
      if (!interactive || !onMove || !fromSq || !toSq || fromSq === toSq) return false;
      try {
        const ch = new Chess(fen);
        const piece = ch.get(fromSq);
        const needsPromo =
          piece?.type === 'p' && ((piece.color === 'w' && toSq[1] === '8') || (piece.color === 'b' && toSq[1] === '1'));
        const mv = ch.move({ from: fromSq, to: toSq, promotion: needsPromo ? 'q' : undefined });
        if (!mv) return false;
        setSelected(null);
        setDragFrom(null);
        onMove(mv);
        return true;
      } catch {
        return false;
      }
    },
    [fen, interactive, onMove],
  );

  const handleSquareClick = (sq) => {
    if (!interactive) return;
    if (selected && selected !== sq.name) {
      if (attemptMove(selected, sq.name)) return;
    }
    if (sq.piece) {
      const turn = String(fen || '').split(' ')[1] || 'w';
      const isWhitePiece = sq.piece === sq.piece.toUpperCase();
      if ((turn === 'w' && isWhitePiece) || (turn === 'b' && !isWhitePiece)) {
        setSelected((cur) => (cur === sq.name ? null : sq.name));
        return;
      }
    }
    setSelected(null);
  };

  const lastRow = flipped ? 0 : 7;
  const firstCol = flipped ? 7 : 0;

  return (
    <div className="bb-board" role="img" aria-label={`Chess position: ${fen}`}>
      {squares.map((s) => {
        const isSelected = selected === s.name;
        const isTarget = legalTargets.has(s.name);
        const isLast = s.name === from || s.name === to;
        return (
          <div
            key={s.name}
            className={`bb-sq ${s.dark ? 'dark' : 'light'}${isLast ? ' last' : ''}${isSelected ? ' spot' : ''}`}
            style={{
              cursor: interactive && (s.piece || isTarget) ? 'pointer' : 'default',
              outline: isSelected ? '3px solid #F5A623' : undefined,
              outlineOffset: isSelected ? '-3px' : undefined,
            }}
            onClick={() => handleSquareClick(s)}
            onDragOver={interactive ? (e) => e.preventDefault() : undefined}
            onDrop={
              interactive
                ? (e) => {
                    e.preventDefault();
                    const src = e.dataTransfer?.getData('text/plain') || dragFrom;
                    attemptMove(src, s.name);
                  }
                : undefined
            }
          >
            {s.file === firstCol && <span className="bb-sq-rank">{8 - s.rank}</span>}
            {s.rank === lastRow && <span className="bb-sq-file">{FILES[s.file]}</span>}
            {isTarget && !s.piece && (
              <span
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  background: 'rgba(27, 114, 116, 0.45)',
                  pointerEvents: 'none',
                }}
              />
            )}
            {s.piece && (
              <span
                draggable={interactive}
                onDragStart={
                  interactive
                    ? (e) => {
                        setDragFrom(s.name);
                        setSelected(s.name);
                        e.dataTransfer?.setData('text/plain', s.name);
                      }
                    : undefined
                }
                className={`bb-piece ${s.piece === s.piece.toUpperCase() ? 'w' : 'b'}`}
              >
                {GLYPH[s.piece.toLowerCase()]}
                {'︎'}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

const CLASSIFICATION_META = {
  brilliant: { label: 'Brilliant', glyph: '!!', color: '#1B7274', bg: '#E6F4F4' },
  great: { label: 'Great', glyph: '!', color: '#2563EB', bg: '#EFF6FF' },
  best: { label: 'Best', glyph: '★', color: '#067647', bg: '#ECFDF3' },
  inaccuracy: { label: 'Inaccuracy', glyph: '?!', color: '#B45309', bg: '#FEF3C7' },
  mistake: { label: 'Mistake', glyph: '?', color: '#C2410C', bg: '#FFEDD5' },
  blunder: { label: 'Blunder', glyph: '??', color: '#B42318', bg: '#FEE4E2' },
};

function normalizeReviewMoves(item) {
  const src = item?.review?.moves || item?.analysis?.moves || item?.review_data?.moves || item?.moves;
  return Array.isArray(src) ? src : [];
}

function normalizeLearningMoments(item, positions) {
  const src =
    item?.review?.learning_moments ||
    item?.analysis?.learning_moments ||
    item?.review_data?.learning_moments ||
    item?.learning_moments;
  if (!Array.isArray(src) || src.length === 0) return [];
  return src.map((m, idx) => {
    let targetPly = Number.isInteger(m?.ply) ? m.ply : null;
    if (targetPly == null && m?.fen_before) {
      const beforeIdx = positions.findIndex((p) => p.fen === m.fen_before);
      if (beforeIdx >= 0 && beforeIdx + 1 < positions.length) targetPly = beforeIdx + 1;
    }
    return { ...m, _idx: idx, _ply: targetPly };
  });
}

function enrichReplayPositions(positions, item) {
  const reviewMoves = normalizeReviewMoves(item);
  if (reviewMoves.length === 0 && !item?.learning_moments && !item?.review?.learning_moments) return positions;
  const enriched = positions.map((pos, idx) => {
    if (idx === 0) return pos;
    const rm = reviewMoves[idx - 1];
    if (!rm || typeof rm !== 'object') return pos;
    const classification = String(rm.classification || rm.tag || '').toLowerCase() || null;
    return {
      ...pos,
      classification,
      evalBefore: rm.eval_before ?? rm.eval ?? null,
      bestMove: rm.best_move ?? null,
      wpLoss: rm.wp_loss ?? null,
      note: pos.note || rm.explanation || rm.comment || null,
    };
  });
  const moments = normalizeLearningMoments(item, enriched);
  moments.forEach((m) => {
    if (m._ply != null && enriched[m._ply]) {
      enriched[m._ply] = { ...enriched[m._ply], learningMoment: m };
    }
  });
  return enriched;
}

export function buildGameReplay(item) {
  const startFen = item?.fen || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  let ch;
  try {
    ch = new Chess(startFen);
  } catch {
    ch = new Chess();
  }
  const positions = [{ fen: ch.fen(), san: 'Start', note: null, turn: ch.turn() }];
  const notesList = Array.isArray(item?.moves_with_notes)
    ? item.moves_with_notes
    : Array.isArray(item?.annotated_moves)
    ? item.annotated_moves
    : [];

  if (notesList.length > 0) {
    notesList.forEach((entry) => {
      const san = typeof entry === 'string' ? entry : entry?.san || entry?.move;
      const note = typeof entry === 'object' && entry ? entry.comment || entry.note || entry.annotation || null : null;
      if (san) {
        try {
          const mv = ch.move(san);
          if (mv) {
            positions.push({
              fen: entry?.fen || ch.fen(),
              san: mv.san,
              from: mv.from,
              to: mv.to,
              note,
              turn: ch.turn(),
            });
            return;
          }
        } catch {
          // If entry already carries FEN, push it safely
        }
      }
      if (entry?.fen) {
        positions.push({ fen: entry.fen, san: san || 'Move', note, turn: String(entry.fen).split(' ')[1] || 'w' });
      }
    });
    if (positions.length > 1) return enrichReplayPositions(positions, item);
  }

  if (item?.pgn) {
    try {
      const parser = new Chess();
      parser.loadPgn(item.pgn);
      const history = parser.history({ verbose: true });
      const comments = typeof parser.getComments === 'function' ? parser.getComments() : [];
      const commentMap = {};
      comments.forEach((c) => {
        if (c?.fen && c?.comment) commentMap[c.fen] = c.comment;
      });
      const replay = new Chess();
      const out = [{ fen: replay.fen(), san: 'Start', note: null, turn: replay.turn() }];
      history.forEach((m) => {
        replay.move(m);
        const fen = replay.fen();
        out.push({ fen, san: m.san, from: m.from, to: m.to, note: commentMap[fen] || null, turn: replay.turn() });
      });
      if (out.length > 1) return enrichReplayPositions(out, item);
    } catch {
      // fall through to solution_san
    }
  }

  const sol = item?.solution_san || item?.solution || item?.moves || item?.best_moves || item?.pv || [];
  const solList = Array.isArray(sol) ? sol : typeof sol === 'string' ? sol.split(/[\s,]+/).filter(Boolean) : [];
  if (solList.length > 0) {
    solList.forEach((tok) => {
      try {
        let mv = null;
        try {
          mv = ch.move(tok);
        } catch {
          if (/^[a-h][1-8][a-h][1-8][qrbn]?$/i.test(tok)) {
            mv = ch.move({ from: tok.slice(0, 2), to: tok.slice(2, 4), promotion: tok[4] || 'q' });
          }
        }
        if (mv) {
          positions.push({ fen: ch.fen(), san: mv.san, from: mv.from, to: mv.to, note: null, turn: ch.turn() });
        }
      } catch {
        // stop at invalid move
      }
    });
  }

  return enrichReplayPositions(positions, item);
}

function MoveCell({ move, isSelected, onClick }) {
  if (!move) return <span />;
  const cls = move.classification ? CLASSIFICATION_META[move.classification] : null;
  return (
    <button
      type="button"
      className={`kp-btn kp-btn-sm ${isSelected ? 'kp-btn-dark' : 'kp-btn-ghost'}`}
      style={{ justifyContent: 'space-between', borderRadius: 6 }}
      onClick={onClick}
    >
      <span>
        {move.san}
        {cls && (
          <span style={{ marginLeft: 4, fontSize: 11, fontWeight: 800, color: isSelected ? '#FDE68A' : cls.color }}>
            {cls.glyph}
          </span>
        )}
      </span>
      <span style={{ display: 'inline-flex', gap: 3 }}>
        {move.learningMoment && <span aria-label="Learning moment">💡</span>}
        {move.note && <span aria-label="Annotated">📝</span>}
      </span>
    </button>
  );
}

export function AnnotatedMoveList({ positions, ply, onSelect }) {
  const last = Math.max(0, positions.length - 1);
  const pairs = [];
  for (let i = 1; i <= last; i += 2) pairs.push(i);

  if (pairs.length === 0) {
    return <p className="kp-muted">No moves found.</p>;
  }

  return (
    <div style={{ border: '1px solid #E4E8E7', borderRadius: 12, padding: 10, maxHeight: 340, overflowY: 'auto' }}>
      {pairs.map((i) => {
        const wMove = positions[i];
        const bMove = i + 1 <= last ? positions[i + 1] : null;
        return (
          <div key={i} style={{ marginBottom: 6 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '34px 1fr 1fr', gap: 4, alignItems: 'center' }}>
              <span className="kp-hint">{Math.ceil(i / 2)}.</span>
              <MoveCell move={wMove} isSelected={ply === i} onClick={() => onSelect(i)} />
              <MoveCell move={bMove} isSelected={ply === i + 1} onClick={() => onSelect(i + 1)} />
            </div>
            {wMove.note && (
              <div className="kp-note kp-note-info" style={{ margin: '6px 0 4px 34px', padding: '6px 10px', fontSize: 12.5 }}>
                <strong>Coach Note on {Math.ceil(i / 2)}. {wMove.san}:</strong> {wMove.note}
              </div>
            )}
            {bMove?.note && (
              <div className="kp-note kp-note-info" style={{ margin: '4px 0 4px 34px', padding: '6px 10px', fontSize: 12.5 }}>
                <strong>Coach Note on {Math.ceil(i / 2)}... {bMove.san}:</strong> {bMove.note}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function GameReplayModal({ game, onClose }) {
  const positions = useMemo(() => buildGameReplay(game), [game]);
  const last = Math.max(0, positions.length - 1);
  const [ply, setPly] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);

  useEffect(() => {
    setPly(0);
    setAutoPlay(false);
  }, [game]);

  useEffect(() => {
    if (!autoPlay || last === 0) return undefined;
    const id = setInterval(() => {
      setPly((p) => {
        if (p >= last) {
          setAutoPlay(false);
          return p;
        }
        return p + 1;
      });
    }, 900);
    return () => clearInterval(id);
  }, [autoPlay, last]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setAutoPlay(false);
        setPly((p) => Math.max(0, p - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setAutoPlay(false);
        setPly((p) => Math.min(last, p + 1));
      } else if (e.key === 'Home') {
        e.preventDefault();
        setAutoPlay(false);
        setPly(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        setAutoPlay(false);
        setPly(last);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [last, onClose]);

  const pos = positions[ply] || positions[0];
  const learningMoments = useMemo(() => normalizeLearningMoments(game, positions), [game, positions]);
  const cls = pos?.classification ? CLASSIFICATION_META[pos.classification] : null;
  const activeMoment = pos?.learningMoment || null;
  const title =
    game?.title ||
    `${game?.white_player || game?.white || 'White'} vs ${game?.black_player || game?.black || 'Black'}`;

  return (
    <div className="kp-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="kp-modal" style={{ maxWidth: 880 }} role="dialog" aria-modal="true" aria-label={title}>
        <div className="kp-card-head">
          <div>
            <div className="kp-eyebrow">Game Replay</div>
            <h2 className="kp-h2">{title}</h2>
            <p className="kp-hint">
              {[
                game?.opening,
                game?.event,
                game?.game_format || game?.format,
                game?.round && `Round ${game.round}`,
                game?.result && `Result: ${game.result}`,
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>
          <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="kp-grid-2" style={{ gridTemplateColumns: 'minmax(0, 1.1fr) minmax(0, 0.9fr)' }}>
          <div>
            <div style={{ maxWidth: 400, margin: '0 auto' }}>
              <InteractiveChessBoard fen={pos.fen} from={pos.from} to={pos.to} flipped={flipped} />
            </div>
            <div className="kp-row" style={{ justifyContent: 'center', marginTop: 12 }}>
              <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" disabled={ply === 0} onClick={() => { setAutoPlay(false); setPly(0); }} aria-label="Start">
                |&lt;
              </button>
              <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" disabled={ply === 0} onClick={() => { setAutoPlay(false); setPly((p) => Math.max(0, p - 1)); }} aria-label="Previous move">
                &lt;
              </button>
              <button type="button" className="kp-btn kp-btn-primary kp-btn-sm" disabled={last === 0} onClick={() => setAutoPlay((a) => !a)}>
                {autoPlay ? 'Pause' : 'Auto Play'}
              </button>
              <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" disabled={ply === last} onClick={() => { setAutoPlay(false); setPly((p) => Math.min(last, p + 1)); }} aria-label="Next move">
                &gt;
              </button>
              <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" disabled={ply === last} onClick={() => { setAutoPlay(false); setPly(last); }} aria-label="End">
                &gt;|
              </button>
              <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={() => setFlipped((f) => !f)}>
                Flip
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="kp-note kp-note-info" style={{ margin: 0 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                {cls && (
                  <span
                    className="kp-badge"
                    style={{ background: cls.bg, color: cls.color, border: `1px solid ${cls.color}33` }}
                  >
                    {cls.label} {cls.glyph}
                  </span>
                )}
                {pos?.evalBefore != null && <span className="kp-hint">Eval before: {pos.evalBefore}</span>}
                {pos?.bestMove && <span className="kp-hint">Best: {pos.bestMove}</span>}
                {pos?.wpLoss != null && <span className="kp-hint">WP loss: {Number(pos.wpLoss).toFixed(1)}%</span>}
              </div>
              <div style={{ marginTop: cls || pos?.bestMove || pos?.evalBefore != null ? 6 : 0 }}>
                {activeMoment ? (
                  <>
                    <strong>{activeMoment.reason || 'Learning Moment'}:</strong> {activeMoment.explanation}
                    {activeMoment.best_line && (
                      <div className="kp-hint" style={{ marginTop: 4 }}>
                        <strong>Best line:</strong> {Array.isArray(activeMoment.best_line) ? activeMoment.best_line.join(' ') : activeMoment.best_line}
                      </div>
                    )}
                    {activeMoment.refutation_line && (
                      <div className="kp-hint" style={{ marginTop: 2 }}>
                        <strong>Refutation:</strong> {Array.isArray(activeMoment.refutation_line) ? activeMoment.refutation_line.join(' ') : activeMoment.refutation_line}
                      </div>
                    )}
                  </>
                ) : pos.note ? (
                  <><strong>Coach Note:</strong> {pos.note}</>
                ) : ply === 0 ? (
                  'Starting position. Step through moves or click Auto Play.'
                ) : (
                  `Move ${Math.ceil(ply / 2)}: ${pos.san} played on the board.`
                )}
              </div>
            </div>
            <AnnotatedMoveList
              positions={positions}
              ply={ply}
              onSelect={(idx) => {
                setAutoPlay(false);
                setPly(idx);
              }}
            />
            {learningMoments.length > 0 && (
              <div style={{ border: '1px solid #E4E8E7', borderRadius: 12, padding: 10 }}>
                <div className="kp-label" style={{ marginBottom: 6 }}>Key Learning Moments ({learningMoments.length})</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 150, overflowY: 'auto' }}>
                  {learningMoments.map((m) => (
                    <button
                      key={m._idx}
                      type="button"
                      className={`kp-btn kp-btn-sm ${m._ply === ply ? 'kp-btn-dark' : 'kp-btn-ghost'}`}
                      style={{ justifyContent: 'space-between', textAlign: 'left', borderRadius: 8 }}
                      disabled={m._ply == null}
                      onClick={() => {
                        if (m._ply != null) {
                          setAutoPlay(false);
                          setPly(m._ply);
                        }
                      }}
                    >
                      <span>{m.reason || `Moment #${m._idx + 1}`}</span>
                      {m._ply != null && <span className="kp-hint">Move {Math.ceil(m._ply / 2)}</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
