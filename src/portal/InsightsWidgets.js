import { useMemo, useState } from 'react';

const PIECE_META = {
  p: { label: 'Pawn', symbol: '♟' },
  pawn: { label: 'Pawn', symbol: '♟' },
  n: { label: 'Knight', symbol: '♞' },
  knight: { label: 'Knight', symbol: '♞' },
  b: { label: 'Bishop', symbol: '♝' },
  bishop: { label: 'Bishop', symbol: '♝' },
  r: { label: 'Rook', symbol: '♜' },
  rook: { label: 'Rook', symbol: '♜' },
  q: { label: 'Queen', symbol: '♛' },
  queen: { label: 'Queen', symbol: '♛' },
  k: { label: 'King', symbol: '♚' },
  king: { label: 'King', symbol: '♚' },
};

function fmtNum(val, decimals = 1) {
  const n = Number(val);
  if (!Number.isFinite(n)) return '—';
  return Number.isInteger(n) ? String(n) : n.toFixed(decimals);
}

function DeltaBadge({ current, previous, unit = '%', higherIsBetter = true }) {
  const cur = Number(current);
  const prev = Number(previous);
  if (!Number.isFinite(cur) || !Number.isFinite(prev)) return null;
  const diff = cur - prev;
  if (Math.abs(diff) < 0.05) return <span className="kp-delta kp-muted">0{unit}</span>;
  const positive = diff > 0;
  const good = higherIsBetter ? positive : !positive;
  return (
    <span className={`kp-delta ${good ? 'up' : 'down'}`}>
      {positive ? '▲' : '▼'} {positive ? '+' : ''}
      {diff.toFixed(1)}
      {unit}
    </span>
  );
}

function normalizePhases(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.map((item) => ({
      key: String(item.phase || item.name || item.label || '').toLowerCase(),
      label: item.label || item.phase || item.name || 'Phase',
      accuracy: item.accuracy ?? item.accuracy_pct ?? item.score ?? item.value ?? null,
      moves: item.moves ?? item.count ?? item.games ?? null,
      acpl: item.acpl ?? item.avg_cpl ?? null,
    }));
  }
  if (typeof raw === 'object') {
    const order = ['opening', 'middlegame', 'endgame'];
    const keys = [...order.filter((k) => k in raw), ...Object.keys(raw).filter((k) => !order.includes(k))];
    return keys.map((k) => {
      const v = raw[k];
      if (v && typeof v === 'object') {
        return {
          key: k.toLowerCase(),
          label: k.charAt(0).toUpperCase() + k.slice(1),
          accuracy: v.accuracy ?? v.accuracy_pct ?? v.score ?? v.value ?? null,
          moves: v.moves ?? v.count ?? v.games ?? null,
          acpl: v.acpl ?? v.avg_cpl ?? null,
        };
      }
      return {
        key: k.toLowerCase(),
        label: k.charAt(0).toUpperCase() + k.slice(1),
        accuracy: v,
        moves: null,
        acpl: null,
      };
    });
  }
  return [];
}

export function AccuracyByPhase({ data, previousData, title = 'Accuracy by Phase' }) {
  const phases = useMemo(() => normalizePhases(data), [data]);
  const prevMap = useMemo(() => {
    const map = {};
    normalizePhases(previousData).forEach((p) => {
      map[p.key] = p;
    });
    return map;
  }, [previousData]);

  return (
    <section className="kp-card">
      <div className="kp-card-head">
        <div>
          <h3 className="kp-h3">{title}</h3>
          <p className="kp-hint">Move quality across Opening, Middlegame, and Endgame</p>
        </div>
      </div>

      {!phases.length ? (
        <p className="kp-muted">No phase accuracy data yet.</p>
      ) : (
        <div className="kp-bar-list">
          {phases.map((p) => {
            const pct = Math.max(0, Math.min(100, Number(p.accuracy) || 0));
            const tone = pct < 60 ? 'bad' : pct < 75 ? 'warn' : '';
            const prev = prevMap[p.key];
            return (
              <div key={p.key || p.label}>
                <div className="kp-bar-top">
                  <strong>{p.label}</strong>
                  <span>
                    <b>{p.accuracy != null ? `${fmtNum(p.accuracy)}%` : '—'}</b>
                    {prev && <DeltaBadge current={p.accuracy} previous={prev.accuracy} />}
                    {p.acpl != null && <span className="kp-hint"> · {fmtNum(p.acpl, 0)} ACPL</span>}
                  </span>
                </div>
                <div className="kp-bar-track">
                  <div className={`kp-bar-fill ${tone}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function normalizePieces(raw) {
  if (!raw) return [];
  let list = [];
  if (Array.isArray(raw)) {
    list = raw.map((item) => {
      const key = String(item.piece || item.name || '').toLowerCase();
      const meta = PIECE_META[key] || { label: item.piece || item.name || 'Piece', symbol: '♟' };
      return {
        key,
        label: meta.label,
        symbol: meta.symbol,
        count: item.mistakes ?? item.blunders ?? item.errors ?? item.count ?? item.value ?? 0,
        accuracy: item.accuracy ?? item.accuracy_pct ?? null,
        avgLoss: item.avg_cp_loss ?? item.cp_loss ?? item.avg_loss ?? null,
      };
    });
  } else if (typeof raw === 'object') {
    list = Object.entries(raw).map(([k, v]) => {
      const key = k.toLowerCase();
      const meta = PIECE_META[key] || { label: k, symbol: '♟' };
      if (v && typeof v === 'object') {
        return {
          key,
          label: meta.label,
          symbol: meta.symbol,
          count: v.mistakes ?? v.blunders ?? v.errors ?? v.count ?? v.value ?? 0,
          accuracy: v.accuracy ?? v.accuracy_pct ?? null,
          avgLoss: v.avg_cp_loss ?? v.cp_loss ?? v.avg_loss ?? null,
        };
      }
      return { key, label: meta.label, symbol: meta.symbol, count: Number(v) || 0, accuracy: null, avgLoss: null };
    });
  }
  return list.sort((a, b) => (Number(b.count) || 0) - (Number(a.count) || 0));
}

export function ProblematicPieces({ data, title = 'Problematic Pieces' }) {
  const pieces = useMemo(() => normalizePieces(data), [data]);
  const maxCount = Math.max(1, ...pieces.map((p) => Number(p.count) || 0));

  return (
    <section className="kp-card">
      <div className="kp-card-head">
        <div>
          <h3 className="kp-h3">{title}</h3>
          <p className="kp-hint">Pieces most frequently involved in mistakes &amp; blunders</p>
        </div>
      </div>

      {!pieces.length ? (
        <p className="kp-muted">No piece error breakdown yet.</p>
      ) : (
        <div className="kp-bar-list">
          {pieces.map((p) => {
            const width = Math.min(100, ((Number(p.count) || 0) / maxCount) * 100);
            return (
              <div key={p.key}>
                <div className="kp-bar-top">
                  <span>
                    <span style={{ fontSize: 17, marginRight: 6 }} aria-hidden="true">{p.symbol}</span>
                    <strong>{p.label}</strong>
                  </span>
                  <span className="kp-muted">
                    <b>{p.count}</b> error{Number(p.count) === 1 ? '' : 's'}
                    {p.accuracy != null && ` · ${fmtNum(p.accuracy)}% acc`}
                    {p.avgLoss != null && ` · ${fmtNum(p.avgLoss, 0)} cp`}
                  </span>
                </div>
                <div className="kp-bar-track">
                  <div className="kp-bar-fill warn" style={{ width: `${width}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function normalizeCategories(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.map((item) => ({
      key: String(item.category || item.type || item.name || item.label || ''),
      label: String(item.label || item.category || item.type || item.name || 'Other').replace(/_/g, ' '),
      count: Number(item.count ?? item.value ?? item.total ?? 0),
      pct: item.percentage ?? item.pct ?? null,
    }));
  }
  if (typeof raw === 'object') {
    return Object.entries(raw).map(([k, v]) => {
      if (v && typeof v === 'object') {
        return {
          key: k,
          label: (v.label || k).replace(/_/g, ' '),
          count: Number(v.count ?? v.value ?? v.total ?? 0),
          pct: v.percentage ?? v.pct ?? null,
        };
      }
      return {
        key: k,
        label: k.replace(/_/g, ' '),
        count: Number(v) || 0,
        pct: null,
      };
    });
  }
  return [];
}

export function MistakesByCategory({ data, previousData, title = 'Mistakes by Category' }) {
  const categories = useMemo(() => normalizeCategories(data).sort((a, b) => b.count - a.count), [data]);
  const prevMap = useMemo(() => {
    const m = {};
    normalizeCategories(previousData).forEach((c) => {
      m[c.key] = c;
    });
    return m;
  }, [previousData]);
  const total = categories.reduce((acc, c) => acc + c.count, 0) || 1;

  return (
    <section className="kp-card">
      <div className="kp-card-head">
        <div>
          <h3 className="kp-h3">{title}</h3>
          <p className="kp-hint">Where evaluation drops happen most often</p>
        </div>
      </div>

      {!categories.length ? (
        <p className="kp-muted">No categorized mistakes recorded yet.</p>
      ) : (
        <div className="kp-bar-list">
          {categories.map((c) => {
            const pct = c.pct != null ? Number(c.pct) : (c.count / total) * 100;
            const prev = prevMap[c.key];
            return (
              <div key={c.key}>
                <div className="kp-bar-top">
                  <strong style={{ textTransform: 'capitalize' }}>{c.label}</strong>
                  <span>
                    <b>{c.count}</b> <span className="kp-hint">({Math.round(pct)}%)</span>
                    {prev && <DeltaBadge current={c.count} previous={prev.count} unit="" higherIsBetter={false} />}
                  </span>
                </div>
                <div className="kp-bar-track">
                  <div className="kp-bar-fill bad" style={{ width: `${Math.min(100, pct)}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function normalizeHeatmap(raw) {
  const counts = {};
  if (!raw) return counts;
  if (Array.isArray(raw)) {
    raw.forEach((item) => {
      const sq = String(item.square || item.sq || '').toLowerCase();
      if (/^[a-h][1-8]$/.test(sq)) {
        counts[sq] = (counts[sq] || 0) + (Number(item.count ?? item.blunders ?? item.value ?? 1) || 0);
      }
    });
  } else if (typeof raw === 'object') {
    Object.entries(raw).forEach(([sqRaw, val]) => {
      const sq = sqRaw.toLowerCase();
      if (/^[a-h][1-8]$/.test(sq)) {
        const num = typeof val === 'object' ? (val?.count ?? val?.blunders ?? val?.value ?? 0) : val;
        counts[sq] = (counts[sq] || 0) + (Number(num) || 0);
      }
    });
  }
  return counts;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = [8, 7, 6, 5, 4, 3, 2, 1];

export function BlunderedSquaresHeatmap({ data, title = 'Blundered Squares Heatmap' }) {
  const [flipped, setFlipped] = useState(false);
  const counts = useMemo(() => normalizeHeatmap(data), [data]);
  const maxVal = Math.max(0, ...Object.values(counts));

  const ranks = flipped ? [...RANKS].reverse() : RANKS;
  const files = flipped ? [...FILES].reverse() : FILES;

  return (
    <section className="kp-card">
      <div className="kp-card-head">
        <div>
          <h3 className="kp-h3">{title}</h3>
          <p className="kp-hint">Target &amp; source squares of major errors</p>
        </div>
        <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={() => setFlipped((f) => !f)}>
          Flip board
        </button>
      </div>

      {maxVal === 0 ? (
        <p className="kp-muted">No blundered square coordinates recorded yet.</p>
      ) : (
        <div className="kp-row" style={{ alignItems: 'flex-start', gap: 18 }}>
          <div className="kp-heatmap-grid" role="img" aria-label="Chessboard blunder frequency heatmap">
            {ranks.map((r, ri) =>
              files.map((f, fi) => {
                const sq = `${f}${r}`;
                const count = counts[sq] || 0;
                const intensity = maxVal ? count / maxVal : 0;
                const dark = (ri + fi) % 2 === 1;
                const style = count > 0
                  ? { background: `rgba(180, 35, 24, ${(0.22 + intensity * 0.72).toFixed(2)})` }
                  : undefined;
                return (
                  <div
                    key={sq}
                    className={`kp-hm-sq ${dark ? 'dark' : 'light'}${intensity >= 0.45 ? ' hot' : ''}`}
                    style={style}
                    title={`${sq}: ${count} error${count === 1 ? '' : 's'}`}
                  >
                    {count > 0 && <span className="kp-hm-count">{count}</span>}
                    <span className="kp-hm-coord">{sq}</span>
                  </div>
                );
              }),
            )}
          </div>
          <div style={{ flex: 1, minWidth: 160 }}>
            <div className="kp-h3" style={{ fontSize: 13 }}>Top hotspots</div>
            <div className="kp-bar-list" style={{ gap: 8, marginTop: 8 }}>
              {Object.entries(counts)
                .filter(([, c]) => c > 0)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 6)
                .map(([sq, c]) => (
                  <div key={sq} className="kp-row" style={{ justifyContent: 'space-between' }}>
                    <code>{sq}</code>
                    <span className="kp-badge kp-badge-bad">{c}</span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export function PlayingStyleProfile({ data, title = 'Playing Style Profile' }) {
  const archetype = data?.archetype || data?.style || data?.label || data?.primary_style || null;
  const summary = data?.summary || data?.description || null;

  const traits = useMemo(() => {
    if (!data) return [];
    const source = data.traits || data.dimensions || data.metrics || data.scores || data;
    if (Array.isArray(source)) {
      return source.map((t) => ({
        key: t.name || t.label || t.key,
        label: String(t.label || t.name || t.key || '').replace(/_/g, ' '),
        score: Number(t.score ?? t.value ?? 0),
      }));
    }
    if (typeof source === 'object') {
      return Object.entries(source)
        .filter(([k, v]) => typeof v === 'number' && !['games_count', 'total_games'].includes(k))
        .map(([k, v]) => ({
          key: k,
          label: k.replace(/_/g, ' '),
          score: v <= 1 ? Math.round(v * 100) : Math.round(v),
        }));
    }
    return [];
  }, [data]);

  return (
    <section className="kp-card">
      <div className="kp-card-head">
        <div>
          <h3 className="kp-h3">{title}</h3>
          <p className="kp-hint">Decision-making tendencies from analyzed games</p>
        </div>
        {archetype && <span className="kp-badge kp-badge-good">{archetype}</span>}
      </div>

      {summary && <p className="kp-muted" style={{ marginBottom: 14 }}>{summary}</p>}

      {!traits.length && !archetype && !summary ? (
        <p className="kp-muted">Not enough games analyzed to compute a style profile yet.</p>
      ) : (
        <div className="kp-bar-list">
          {traits.map((t) => {
            const pct = Math.max(0, Math.min(100, t.score));
            return (
              <div key={t.key}>
                <div className="kp-bar-top">
                  <strong style={{ textTransform: 'capitalize' }}>{t.label}</strong>
                  <b>{pct}/100</b>
                </div>
                <div className="kp-bar-track">
                  <div className="kp-bar-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function RecommendedPuzzles({
  puzzles,
  title = 'Recommended Puzzles',
  onAssign,
  assignBusyId = null,
}) {
  const list = Array.isArray(puzzles) ? puzzles : puzzles?.items || puzzles?.puzzles || [];

  return (
    <section className="kp-card">
      <div className="kp-card-head">
        <div>
          <h3 className="kp-h3">{title}</h3>
          <p className="kp-hint">Targeted training themes derived from recent mistakes</p>
        </div>
      </div>

      {!list.length ? (
        <p className="kp-muted">No recommended puzzles available yet.</p>
      ) : (
        <div>
          {list.map((p, idx) => {
            const id = p.id || p.puzzle_id || p.theme || idx;
            const theme = p.theme || p.title || p.name || p.topic || `Puzzle #${idx + 1}`;
            const rating = p.rating || p.difficulty;
            const reason = p.reason || p.description || p.note;
            const url = p.url || p.lichess_url;
            return (
              <div key={id} className="kp-list-row">
                <div style={{ flex: 1, minWidth: 200 }}>
                  <div className="kp-row" style={{ gap: 8 }}>
                    <strong style={{ textTransform: 'capitalize' }}>{String(theme).replace(/_/g, ' ')}</strong>
                    {rating && <span className="kp-badge kp-badge-info">{rating}</span>}
                  </div>
                  {reason && <p className="kp-hint" style={{ marginTop: 4 }}>{reason}</p>}
                </div>
                <div className="kp-row">
                  {url && (
                    <a href={url} target="_blank" rel="noreferrer" className="kp-btn kp-btn-ghost kp-btn-sm">
                      Practice
                    </a>
                  )}
                  {onAssign && (
                    <button
                      type="button"
                      className="kp-btn kp-btn-primary kp-btn-sm"
                      disabled={assignBusyId === id}
                      onClick={() => onAssign(p, id)}
                    >
                      {assignBusyId === id ? 'Assigning…' : 'Assign homework'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function extractInsights(dashboard) {
  if (!dashboard) return {};
  const insights = dashboard.insights || dashboard;
  return {
    accuracyByPhase: insights.accuracy_by_phase || insights.phase_accuracy || dashboard.accuracy_by_phase,
    problematicPieces: insights.problematic_pieces || insights.piece_errors || dashboard.problematic_pieces,
    mistakesByCategory: insights.mistakes_by_category || insights.error_categories || dashboard.mistakes_by_category,
    blunderedSquares: insights.blundered_squares || insights.blunder_squares || dashboard.blundered_squares,
    playingStyle: insights.playing_style || insights.style_profile || dashboard.playing_style,
    recommendedPuzzles: insights.recommended_puzzles || dashboard.recommended_puzzles || dashboard.puzzles,
  };
}

export function StudentInsightsGrid({ dashboard, previousDashboard, onAssignPuzzle, assignBusyId }) {
  const cur = extractInsights(dashboard);
  const prev = extractInsights(previousDashboard);

  return (
    <div className="kp-grid-2">
      <AccuracyByPhase data={cur.accuracyByPhase} previousData={prev.accuracyByPhase} />
      <PlayingStyleProfile data={cur.playingStyle} />
      <MistakesByCategory data={cur.mistakesByCategory} previousData={prev.mistakesByCategory} />
      <ProblematicPieces data={cur.problematicPieces} />
      <BlunderedSquaresHeatmap data={cur.blunderedSquares} />
      <RecommendedPuzzles
        puzzles={cur.recommendedPuzzles}
        onAssign={onAssignPuzzle}
        assignBusyId={assignBusyId}
      />
    </div>
  );
}

