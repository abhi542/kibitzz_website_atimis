import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { AnnotatedMoveList, InteractiveChessBoard, buildGameReplay } from './InteractiveBoard';
import { portalApi } from './apiClient';

const MAX_ATTEMPTS = 5;

function accuracyForAttempts(n) {
  if (n <= 1) return 100;
  if (n === 2) return 85;
  if (n === 3) return 70;
  if (n === 4) return 55;
  return 40;
}

function parseInitialBoard(puzzle) {
  const startFen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  if (!puzzle) return { fen: startFen, turn: 'w', from: null, to: null };
  if (puzzle.fen) {
    try {
      const ch = new Chess(puzzle.fen);
      return { fen: ch.fen(), turn: ch.turn(), from: puzzle.from || null, to: puzzle.to || null };
    } catch {
      return { fen: puzzle.fen, turn: String(puzzle.fen).split(' ')[1] || 'w', from: null, to: null };
    }
  }
  if (puzzle.pgn) {
    try {
      const ch = new Chess();
      ch.loadPgn(puzzle.pgn);
      const history = ch.history({ verbose: true });
      if (history.length > 0) {
        const last = history[history.length - 1];
        return { fen: ch.fen(), turn: ch.turn(), from: last.from, to: last.to };
      }
    } catch {
      // ignore invalid PGN
    }
  }
  return { fen: startFen, turn: 'w', from: null, to: null };
}

function getExpectedMoves(puzzle) {
  if (!puzzle) return [];
  const raw = puzzle.solution_san || puzzle.solution || puzzle.moves || puzzle.best_moves || puzzle.pv || [];
  if (Array.isArray(raw)) return raw.map((m) => String(m).trim()).filter(Boolean);
  if (typeof raw === 'string') return raw.split(/[\s,]+/).filter(Boolean);
  return [];
}

function matchesMove(mv, expectedToken) {
  if (!mv || !expectedToken) return false;
  const target = String(expectedToken).trim().toLowerCase().replace(/[+#=!?]/g, '');
  const uci = `${mv.from}${mv.to}${mv.promotion || ''}`.toLowerCase();
  const san = String(mv.san || '').toLowerCase().replace(/[+#=!?]/g, '');
  return uci === target || san === target;
}

export default function TacticsPractice({ initialMotif = '', initialPuzzleId = '', initialPuzzle = null, initialStats = null, onStatsRefresh, onBack }) {
  const [catalogState, setCatalogState] = useState({ loading: true, motifs: [], error: null });
  const [statsState, setStatsState] = useState({
    loading: !initialStats,
    data: initialStats || null,
    error: null,
  });
  const [selectedMotif, setSelectedMotif] = useState(initialMotif || '');
  const [puzzles, setPuzzles] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [singlePuzzle, setSinglePuzzle] = useState(initialPuzzle || null);
  const [puzzlesLoading, setPuzzlesLoading] = useState(false);
  const [puzzlesError, setPuzzlesError] = useState(null);

  const [practiceMode, setPracticeMode] = useState('solve'); // 'solve' | 'learn'
  const [learnPly, setLearnPly] = useState(0);
  const [learnAutoPlay, setLearnAutoPlay] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [solveFen, setSolveFen] = useState(null);
  const [solveLastMove, setSolveLastMove] = useState({ from: null, to: null });
  const [solutionStep, setSolutionStep] = useState(0);
  const [isOppThinking, setIsOppThinking] = useState(false);
  const [solvedStats, setSolvedStats] = useState(null);

  const [moveInput, setMoveInput] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [attemptBusy, setAttemptBusy] = useState(false);

  const oppTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (oppTimerRef.current) clearTimeout(oppTimerRef.current);
    };
  }, []);

  const loadStats = useCallback(() => {
    setStatsState((s) => ({ ...s, loading: !s.data, error: null }));
    portalApi
      .get('/api/tactics/puzzle/stats')
      .then((data) => setStatsState({ loading: false, data, error: null }))
      .catch(async (error) => {
        // Backend route /api/tactics/puzzle/{puzzle_id} currently shadows /api/tactics/puzzle/stats (404 "Puzzle 'stats' not found").
        // Fall back cleanly to /api/student/academy_dashboard -> puzzle_performance.
        try {
          const dash = await portalApi.get('/api/student/academy_dashboard');
          if (dash?.puzzle_performance) {
            setStatsState({ loading: false, data: dash.puzzle_performance, error: null });
            onStatsRefresh && onStatsRefresh();
            return;
          }
        } catch {
          // ignore if unauthenticated / not enrolled
        }
        if (initialStats) {
          setStatsState({ loading: false, data: initialStats, error: null });
          return;
        }
        if (error?.status === 404) {
          setStatsState({ loading: false, data: null, error: null });
        } else {
          setStatsState({ loading: false, data: null, error });
        }
      });
  }, [initialStats, onStatsRefresh]);

  useEffect(() => {
    if (initialStats) {
      setStatsState((s) => ({ loading: false, data: s.data || initialStats, error: null }));
    }
  }, [initialStats]);

  useEffect(() => {
    portalApi
      .get('/api/tactics/catalog', { auth: false })
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.motifs || res?.catalog || res?.items || [];
        setCatalogState({ loading: false, motifs: list, error: null });
        if (!initialMotif && !initialPuzzleId && !initialPuzzle && list.length > 0) {
          const first = typeof list[0] === 'string' ? list[0] : list[0].motif || list[0].id || list[0].key || '';
          if (first) setSelectedMotif(first);
        }
      })
      .catch((err) => setCatalogState({ loading: false, motifs: [], error: err }));
    loadStats();
  }, [initialMotif, initialPuzzleId, initialPuzzle, loadStats]);

  const currentPuzzle = singlePuzzle || puzzles[activeIndex] || null;
  const basePos = useMemo(() => parseInitialBoard(currentPuzzle), [currentPuzzle]);
  const replayPositions = useMemo(() => buildGameReplay(currentPuzzle), [currentPuzzle]);
  const expectedMoves = useMemo(() => getExpectedMoves(currentPuzzle), [currentPuzzle]);

  const resetPuzzleUi = useCallback((puzzleObj) => {
    if (oppTimerRef.current) clearTimeout(oppTimerRef.current);
    const parsed = parseInitialBoard(puzzleObj);
    setSolveFen(parsed.fen);
    setSolveLastMove({ from: parsed.from, to: parsed.to });
    setSolutionStep(0);
    setIsOppThinking(false);
    setAttempts(0);
    setFeedback(null);
    setSolvedStats(null);
    setShowHint(false);
    setShowSolution(false);
    setMoveInput('');
    setLearnPly(0);
    setLearnAutoPlay(false);
    setStartedAt(Date.now());
  }, []);

  useEffect(() => {
    if (initialPuzzle) {
      setSinglePuzzle(initialPuzzle);
      resetPuzzleUi(initialPuzzle);
    }
  }, [initialPuzzle, resetPuzzleUi]);

  const loadByMotif = useCallback(
    async (motif) => {
      if (!motif) return;
      setPuzzlesLoading(true);
      setPuzzlesError(null);
      setSinglePuzzle(null);
      try {
        const res = await portalApi.get(
          `/api/tactics/puzzles?motif=${encodeURIComponent(motif)}&count=5`,
          { auth: false },
        );
        const list = Array.isArray(res) ? res : res?.puzzles || res?.items || [];
        setPuzzles(list);
        setActiveIndex(0);
        resetPuzzleUi(list[0] || null);
      } catch (err) {
        setPuzzlesError(err?.message || 'Could not load puzzles for this motif.');
      } finally {
        setPuzzlesLoading(false);
      }
    },
    [resetPuzzleUi],
  );

  const loadSinglePuzzle = useCallback(
    async (puzzleId) => {
      if (!puzzleId) return;
      setPuzzlesLoading(true);
      setPuzzlesError(null);
      try {
        const data = await portalApi.get(`/api/tactics/puzzle/${encodeURIComponent(puzzleId)}`, { auth: false });
        const pObj = data?.puzzle || data;
        setSinglePuzzle(pObj);
        resetPuzzleUi(pObj);
      } catch (err) {
        setPuzzlesError(err?.message || 'Could not load puzzle.');
      } finally {
        setPuzzlesLoading(false);
      }
    },
    [resetPuzzleUi],
  );

  useEffect(() => {
    if (initialPuzzleId && !initialPuzzle) {
      loadSinglePuzzle(initialPuzzleId);
    }
  }, [initialPuzzleId, initialPuzzle, loadSinglePuzzle]);

  useEffect(() => {
    if (!initialPuzzleId && !initialPuzzle && selectedMotif) {
      loadByMotif(selectedMotif);
    }
  }, [initialPuzzleId, initialPuzzle, selectedMotif, loadByMotif]);

  // Learn Mode Auto Play interval
  useEffect(() => {
    const last = Math.max(0, replayPositions.length - 1);
    if (practiceMode !== 'learn' || !learnAutoPlay || last === 0) return undefined;
    const id = setInterval(() => {
      setLearnPly((p) => {
        if (p >= last) {
          setLearnAutoPlay(false);
          return p;
        }
        return p + 1;
      });
    }, 950);
    return () => clearInterval(id);
  }, [practiceMode, learnAutoPlay, replayPositions.length]);

  const notifyPuzzleSolved = async (totalAttempts, elapsed) => {
    const puzzleId = currentPuzzle?.id || currentPuzzle?.puzzle_id;
    const acc = accuracyForAttempts(totalAttempts);
    setSolvedStats({ attempts: totalAttempts, accuracy: acc, timeSec: elapsed });
    if (!puzzleId) return;
    setAttemptBusy(true);
    try {
      await portalApi.post('/api/tactics/puzzle/attempt', {
        puzzle_id: puzzleId,
        motif: currentPuzzle.motif || selectedMotif || undefined,
        attempts: totalAttempts,
        solved: true,
        mode: 'solve',
        accuracy: acc,
        time_spent_seconds: elapsed,
      });
      loadStats();
    } catch {
      // Non-fatal
    } finally {
      setAttemptBusy(false);
    }
  };

  const evaluatePlayedMove = async (playedMove) => {
    if (!currentPuzzle || solvedStats || isOppThinking) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    const activeFen = solveFen || basePos.fen;

    const targetMove = expectedMoves[solutionStep];
    const isCorrect = expectedMoves.length === 0 || matchesMove(playedMove, targetMove);

    if (!isCorrect) {
      const exhausted = nextAttempts >= MAX_ATTEMPTS;
      if (exhausted) setShowSolution(true);
      setFeedback({
        tone: 'bad',
        text: exhausted
          ? `5 attempts reached (${playedMove.san}). Solution revealed below — try Learn Mode to walk through the idea.`
          : `Not quite (${playedMove.san}). Attempt ${nextAttempts} of ${MAX_ATTEMPTS}.`,
      });
      return;
    }

    const ch = new Chess(activeFen);
    const mv = ch.move({ from: playedMove.from, to: playedMove.to, promotion: playedMove.promotion || 'q' });
    if (!mv) return;
    const afterPlayerFen = ch.fen();
    const nextStep = solutionStep + 1;

    setSolveFen(afterPlayerFen);
    setSolveLastMove({ from: mv.from, to: mv.to });
    setSolutionStep(nextStep);
    setMoveInput('');

    // If line is complete, trigger solve completion immediately
    if (expectedMoves.length === 0 || nextStep >= expectedMoves.length) {
      const elapsed = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      setFeedback({ tone: 'good', text: expectedMoves.length > 0 ? `Correct! ${mv.san} wins.` : 'Solved!' });
      await notifyPuzzleSolved(nextAttempts, elapsed);
      return;
    }

    // Auto-play opponent's reply after ~500ms
    const oppToken = expectedMoves[nextStep];
    setFeedback({ tone: 'good', text: `Good move (${mv.san})! Waiting for opponent reply…` });
    setIsOppThinking(true);
    oppTimerRef.current = setTimeout(async () => {
      try {
        const oppBoard = new Chess(afterPlayerFen);
        let oppMv = null;
        try {
          oppMv = oppBoard.move(oppToken);
        } catch {
          if (/^[a-h][1-8][a-h][1-8][qrbn]?$/i.test(oppToken)) {
            oppMv = oppBoard.move({
              from: oppToken.slice(0, 2),
              to: oppToken.slice(2, 4),
              promotion: oppToken[4] || 'q',
            });
          }
        }
        if (oppMv) {
          const stepAfterOpp = nextStep + 1;
          setSolveFen(oppBoard.fen());
          setSolveLastMove({ from: oppMv.from, to: oppMv.to });
          setSolutionStep(stepAfterOpp);
          if (stepAfterOpp >= expectedMoves.length) {
            const elapsed = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
            setFeedback({ tone: 'good', text: `Correct! Puzzle complete.` });
            await notifyPuzzleSolved(nextAttempts, elapsed);
          } else {
            setFeedback({ tone: 'good', text: `Opponent played ${oppMv.san}. Find the continuation!` });
          }
        }
      } finally {
        setIsOppThinking(false);
      }
    }, 500);
  };

  const handleTextMoveSubmit = async (e) => {
    e.preventDefault();
    if (!moveInput.trim() || !currentPuzzle || isOppThinking) return;
    const raw = moveInput.trim();
    const activeFen = solveFen || basePos.fen;
    try {
      const ch = new Chess(activeFen);
      let mv = null;
      try {
        mv = ch.move(raw);
      } catch {
        if (/^[a-h][1-8][a-h][1-8][qrbn]?$/i.test(raw)) {
          mv = ch.move({ from: raw.slice(0, 2), to: raw.slice(2, 4), promotion: raw[4] || 'q' });
        }
      }
      if (!mv) {
        setFeedback({ tone: 'bad', text: `"${raw}" is not a legal move in this position.` });
        return;
      }
      await evaluatePlayedMove(mv);
    } catch {
      setFeedback({ tone: 'bad', text: `"${raw}" is not a legal move.` });
    }
  };

  const nextPuzzle = async () => {
    if (!singlePuzzle && activeIndex + 1 < puzzles.length) {
      const nextIdx = activeIndex + 1;
      setActiveIndex(nextIdx);
      resetPuzzleUi(puzzles[nextIdx]);
      return;
    }

    const currentId = currentPuzzle?.id || currentPuzzle?.puzzle_id || '';
    setPuzzlesLoading(true);
    setPuzzlesError(null);
    try {
      const qs = new URLSearchParams();
      if (currentId) qs.set('current_id', currentId);
      if (selectedMotif) qs.set('motif', selectedMotif);
      const next = await portalApi.get(`/api/tactics/puzzle/next?${qs.toString()}`, { auth: false });
      const nextPuzzleObj = next?.puzzle || next;
      if (nextPuzzleObj) {
        setSinglePuzzle(nextPuzzleObj);
        resetPuzzleUi(nextPuzzleObj);
      }
    } catch (err) {
      setPuzzlesError(err?.message || 'No more puzzles in this sequence.');
    } finally {
      setPuzzlesLoading(false);
    }
  };

  const activeBoardPos =
    practiceMode === 'learn' && replayPositions.length > 0
      ? replayPositions[Math.min(learnPly, replayPositions.length - 1)]
      : { fen: solveFen || basePos.fen, from: solveLastMove.from, to: solveLastMove.to, turn: basePos.turn };

  const stats = statsState.data || {};
  const rawMotifs = stats.motifs ?? stats.by_motif;
  const motifStats = Array.isArray(rawMotifs)
    ? rawMotifs
    : rawMotifs && typeof rawMotifs === 'object'
    ? Object.entries(rawMotifs).map(([motif, val]) => ({
        motif,
        attempted: val?.attempted ?? val?.attempts ?? 0,
        solved: val?.solved ?? 0,
        accuracy:
          val?.accuracy ?? (val?.attempted ? Math.round(((val?.solved ?? 0) / val.attempted) * 100) : 0),
      }))
    : [];

  const boardFlipped = flipped ? basePos.turn !== 'b' : basePos.turn === 'b';
  const learnLast = Math.max(0, replayPositions.length - 1);

  return (
    <div className="kp-grid-2">
      <section className="kp-card">
        <div className="kp-card-head">
          <div>
            <div className="kp-eyebrow">Tactics Lab</div>
            <h2 className="kp-h2">Interactive Practice</h2>
          </div>
          <div className="kp-row">
            {onBack && (
              <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={onBack}>
                ← Exit
              </button>
            )}
            {catalogState.motifs.length > 0 && (
              <select
                className="kp-select"
                style={{ width: 'auto' }}
                value={selectedMotif}
                onChange={(e) => {
                  setSinglePuzzle(null);
                  setSelectedMotif(e.target.value);
                }}
                aria-label="Select tactical motif"
              >
                {catalogState.motifs.map((m) => {
                  const key = typeof m === 'string' ? m : m.motif || m.id || m.key || m.name;
                  const label = typeof m === 'string' ? m : m.label || m.name || m.motif;
                  return (
                    <option key={key} value={key}>
                      {String(label).replace(/_/g, ' ')}
                    </option>
                  );
                })}
              </select>
            )}
          </div>
        </div>

        {puzzlesLoading && <p className="kp-muted">Loading puzzle…</p>}
        {puzzlesError && <div className="kp-error" role="alert">{puzzlesError}</div>}

        {!puzzlesLoading && !currentPuzzle && (
          <div className="kp-empty-state">
            <div className="kp-empty-icon">♞</div>
            <p className="kp-muted">Select a tactical motif above to start practicing.</p>
          </div>
        )}

        {!puzzlesLoading && currentPuzzle && (
          <>
            <div className="kp-tabs" style={{ marginBottom: 14 }}>
              <button
                type="button"
                className={`kp-tab${practiceMode === 'solve' ? ' active' : ''}`}
                onClick={() => {
                  setLearnAutoPlay(false);
                  setPracticeMode('solve');
                }}
              >
                Solve Mode
              </button>
              <button
                type="button"
                className={`kp-tab${practiceMode === 'learn' ? ' active' : ''}`}
                onClick={() => setPracticeMode('learn')}
              >
                Learn Mode
              </button>
            </div>

            <div className="kp-row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
              <div>
                <strong style={{ textTransform: 'capitalize' }}>
                  {String(currentPuzzle.custom_title || currentPuzzle.title || currentPuzzle.motif || selectedMotif || 'Puzzle').replace(/_/g, ' ')}
                </strong>
                <div className="kp-hint">
                  <span className="kp-badge kp-badge-gold" style={{ marginRight: 6 }}>
                    {basePos.turn === 'b' ? 'Black to Move' : 'White to Move'}
                  </span>
                  {currentPuzzle.difficulty && `${currentPuzzle.difficulty} · `}
                  {currentPuzzle.rating ? `Rating ${currentPuzzle.rating}` : ''}
                </div>
              </div>
              <div className="kp-row">
                {practiceMode === 'solve' && (
                  <span className={`kp-badge ${attempts >= MAX_ATTEMPTS ? 'kp-badge-bad' : 'kp-badge-info'}`}>
                    Attempts: {attempts} / {MAX_ATTEMPTS}
                  </span>
                )}
                <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={() => setFlipped((f) => !f)}>
                  Flip
                </button>
              </div>
            </div>

            <div style={{ maxWidth: 370, margin: '0 auto 14px' }}>
              <InteractiveChessBoard
                fen={activeBoardPos.fen}
                from={activeBoardPos.from}
                to={activeBoardPos.to}
                flipped={boardFlipped}
                interactive={practiceMode === 'solve' && !solvedStats && !isOppThinking}
                onMove={evaluatePlayedMove}
              />
            </div>

            {practiceMode === 'learn' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="kp-row" style={{ justifyContent: 'center' }}>
                  <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" disabled={learnPly === 0} onClick={() => { setLearnAutoPlay(false); setLearnPly(0); }} aria-label="First move">|&lt;</button>
                  <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" disabled={learnPly === 0} onClick={() => { setLearnAutoPlay(false); setLearnPly((p) => Math.max(0, p - 1)); }} aria-label="Previous move">&lt;</button>
                  <button type="button" className="kp-btn kp-btn-primary kp-btn-sm" disabled={learnLast === 0} onClick={() => setLearnAutoPlay((a) => !a)}>
                    {learnAutoPlay ? 'Pause' : 'Auto Play'}
                  </button>
                  <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" disabled={learnPly >= learnLast} onClick={() => { setLearnAutoPlay(false); setLearnPly((p) => Math.min(learnLast, p + 1)); }} aria-label="Next move">&gt;</button>
                  <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" disabled={learnPly >= learnLast} onClick={() => { setLearnAutoPlay(false); setLearnPly(learnLast); }} aria-label="Final move">&gt;|</button>
                </div>

                <div className="kp-note kp-note-info" style={{ margin: 0 }}>
                  {activeBoardPos.note ? (
                    <><strong>Coach Note:</strong> {activeBoardPos.note}</>
                  ) : learnPly === 0 ? (
                    'Starting position. Step through the annotated moves below.'
                  ) : (
                    `Move ${Math.ceil(learnPly / 2)}: ${activeBoardPos.san} played on the board.`
                  )}
                </div>

                <AnnotatedMoveList
                  positions={replayPositions}
                  ply={learnPly}
                  onSelect={(idx) => {
                    setLearnAutoPlay(false);
                    setLearnPly(idx);
                  }}
                />
              </div>
            ) : solvedStats ? (
              <div className="kp-note kp-note-good" style={{ marginBottom: 12 }}>
                <strong>Puzzle Solved!</strong>
                <div className="kp-row" style={{ marginTop: 8, gap: 16 }}>
                  <span>Attempts: <b>{solvedStats.attempts}</b></span>
                  <span>Accuracy: <b>{solvedStats.accuracy}%</b></span>
                  <span>Time Taken: <b>{solvedStats.timeSec}s</b></span>
                </div>
                <div className="kp-row" style={{ marginTop: 10 }}>
                  <button type="button" className="kp-btn kp-btn-primary kp-btn-sm" onClick={nextPuzzle}>
                    Next Puzzle →
                  </button>
                  <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={() => setPracticeMode('learn')}>
                    Review in Learn Mode
                  </button>
                  {onBack && (
                    <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={onBack}>
                      Done · Back
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <>
                <p className="kp-hint" style={{ marginBottom: 8 }}>
                  Drag and drop (or click) pieces on the board, or enter move notation below:
                </p>
                <form onSubmit={handleTextMoveSubmit} className="kp-row" style={{ marginBottom: 12 }}>
                  <input
                    type="text"
                    className="kp-input"
                    style={{ flex: 1 }}
                    value={moveInput}
                    onChange={(e) => setMoveInput(e.target.value)}
                    placeholder="Enter move (e.g. Qxf7# or e2e4)"
                  />
                  <button type="submit" className="kp-btn kp-btn-primary kp-btn-sm" disabled={attemptBusy || isOppThinking || !moveInput.trim()}>
                    Check move
                  </button>
                </form>
              </>
            )}

            {feedback && !solvedStats && (
              <div className={`kp-note ${feedback.tone === 'good' ? 'kp-note-good' : 'kp-note-bad'}`}>
                {feedback.text}
              </div>
            )}

            <div className="kp-row" style={{ justifyContent: 'space-between', marginTop: 10 }}>
              <div className="kp-row">
                {(currentPuzzle.custom_hint || currentPuzzle.hint || currentPuzzle.theory) && (
                  <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={() => setShowHint((h) => !h)}>
                    {showHint ? 'Hide hint' : 'Show hint'}
                  </button>
                )}
                {expectedMoves.length > 0 && (
                  <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={() => setShowSolution((s) => !s)}>
                    {showSolution ? 'Hide Solution' : 'Show / Hide Solution'}
                  </button>
                )}
              </div>
              <button type="button" className="kp-btn kp-btn-dark kp-btn-sm" onClick={nextPuzzle}>
                Next Puzzle →
              </button>
            </div>

            {showHint && (currentPuzzle.custom_hint || currentPuzzle.hint || currentPuzzle.theory) && (
              <div className="kp-note kp-note-info" style={{ marginTop: 12 }}>
                {currentPuzzle.custom_hint || currentPuzzle.hint || currentPuzzle.theory}
              </div>
            )}
            {showSolution && expectedMoves.length > 0 && (
              <div className="kp-note kp-note-warn" style={{ marginTop: 12 }}>
                Solution line: <code>{expectedMoves.join(' ')}</code>
              </div>
            )}
          </>
        )}
      </section>

      <section className="kp-card">
        <div className="kp-card-head">
          <div>
            <div className="kp-eyebrow">Progress</div>
            <h2 className="kp-h2">Your Tactics Stats</h2>
            <p className="kp-hint">Motif accuracy and puzzle completion across practice &amp; homework</p>
          </div>
          <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={loadStats}>
            Refresh
          </button>
        </div>

        {statsState.loading && !statsState.data && <p className="kp-muted">Loading tactics stats…</p>}
        {statsState.error && <div className="kp-error" role="alert">{statsState.error.message}</div>}

        <div className="kp-grid-2" style={{ marginBottom: 16 }}>
          <div className="kp-stat">
            <div className="kp-stat-label">Puzzles Solved</div>
            <div className="kp-stat-val">{stats.total_solved ?? stats.solved ?? 0}</div>
            <div className="kp-stat-sub">Of {stats.total_attempted ?? stats.total_attempts ?? stats.attempts ?? 0} attempts</div>
          </div>
          <div className="kp-stat">
            <div className="kp-stat-label">Overall Accuracy</div>
            <div className="kp-stat-val">
              {(stats.overall_accuracy ?? stats.accuracy) != null
                ? `${Number(stats.overall_accuracy ?? stats.accuracy).toFixed(1)}%`
                : '—'}
            </div>
            <div className="kp-stat-sub">Across all motifs</div>
          </div>
        </div>

        {motifStats.length === 0 ? (
          <p className="kp-muted">Solve a few puzzles on the left to build your motif accuracy breakdown.</p>
        ) : (
          <div className="kp-bar-list">
            {motifStats.map((m, i) => {
              const att = m.attempted ?? m.attempts ?? m.total ?? m.solved ?? 0;
              const pct = Math.max(0, Math.min(100, Number(m.accuracy ?? m.accuracy_pct ?? (att ? (m.solved / att) * 100 : 0))));
              return (
                <div key={m.motif || i}>
                  <div className="kp-bar-top">
                    <strong style={{ textTransform: 'capitalize' }}>{String(m.motif || m.name || 'Motif').replace(/_/g, ' ')}</strong>
                    <span>
                      <b>{pct.toFixed(0)}%</b>
                      {m.solved != null && <span className="kp-hint"> ({m.solved}/{att})</span>}
                    </span>
                  </div>
                  <div className="kp-bar-track">
                    <div className={`kp-bar-fill ${pct < 60 ? 'bad' : pct < 75 ? 'warn' : ''}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
