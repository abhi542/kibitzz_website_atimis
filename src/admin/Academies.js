import { useState } from 'react';
import { api } from './api';
import { Action, Counts, Loading, useLoad } from './ui';

// Academy / school mapping for players, and the academy leaderboard it feeds.
export default function Academies({ tid, onMapped }) {
  const [reloadKey, setReloadKey] = useState(0);
  const mapped = () => {
    setReloadKey((k) => k + 1);
    onMapped && onMapped();
  };
  return (
    <>
      <RosterUpload tid={tid} onDone={mapped} />
      <AcademyLeaderboard tid={tid} reloadKey={reloadKey} />
    </>
  );
}

const nameOf = (r) => r.display_name || r.name || r.player_name || '—';

function RosterUpload({ tid, onDone }) {
  const [academyName, setAcademyName] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [saved, setSaved] = useState(null);

  const matched = preview?.matched || [];
  const unmatched = preview?.unmatched || [];
  const ambiguous = preview?.ambiguous || [];
  const counts = {
    matched: preview?.counts?.matched ?? matched.length,
    unmatched: preview?.counts?.unmatched ?? unmatched.length,
    ambiguous: preview?.counts?.ambiguous ?? ambiguous.length,
  };

  return (
    <div className="bb-card">
      <h3>Academies / schools</h3>
      <p className="bb-muted">
        Upload an Excel roster to tag players with their academy or school. Rows are matched against the chess-results
        player list; nothing is saved until you confirm. For a single-school sheet without an Academy column, type the
        school name.
      </p>
      <div className="bb-row" style={{ marginTop: 10 }}>
        <input
          type="text"
          placeholder="Academy / school name (optional)"
          value={academyName}
          onChange={(e) => setAcademyName(e.target.value)}
          style={{ width: 260 }}
        />
        <input type="file" accept=".xlsx" onChange={(e) => { setFile(e.target.files?.[0] || null); setPreview(null); setSaved(null); }} />
        <Action
          disabled={!file}
          run={() => api.upload(`/api/admin/t/${tid}/academies/preview`, file, { academy_name: academyName.trim() })}
          onDone={(p) => { setPreview(p); setSaved(null); }}
        >
          Preview academy mapping
        </Action>
        <Action
          kind="ghost"
          confirm="Set each player's academy from their chess-results Club/City? Existing academy mappings may be replaced."
          run={() => api.post(`/api/admin/t/${tid}/academies/seed-from-club`)}
          onDone={(r) => { setSaved(r); onDone(); }}
        >
          Seed academies from Club/City
        </Action>
      </div>

      {saved && <p className="bb-note bb-note-info">Saved{typeof saved.updated === 'number' ? `: ${saved.updated} players` : typeof saved.mapped === 'number' ? `: ${saved.mapped} players` : ''}.</p>}

      {preview && (
        <>
          <Counts counts={counts} />
          {matched.length > 0 && (
            <>
              <h4 className="bb-switch-head">Matched</h4>
              <div className="bb-table-wrap bb-scroll">
                <table className="bb-table">
                  <thead><tr><th>No</th><th>Name</th><th>Category</th><th>Academy</th></tr></thead>
                  <tbody>
                    {matched.map((m) => (
                      <tr key={m.player_id} className={m.category_mismatch ? 'bb-flag' : ''}>
                        <td>{m.start_no}</td>
                        <td>{nameOf(m)}</td>
                        <td>
                          {m.category || '—'}
                          {m.category_mismatch && (
                            <div className="bb-hint">
                              differs from roster{m.roster_category || m.sheet_category ? ` (${m.roster_category || m.sheet_category})` : ''}
                            </div>
                          )}
                        </td>
                        <td>{m.academy}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          <NotFound title="Unmatched (not found in the player list)" rows={unmatched} />
          <NotFound title="Ambiguous (more than one possible player)" rows={ambiguous} />
          <div className="bb-row" style={{ marginTop: 10 }}>
            <Action
              disabled={!matched.length}
              confirm={`Save academies for ${matched.length} matched players?`}
              run={() => api.post(`/api/admin/t/${tid}/academies/map`, {
                mappings: matched.map((m) => ({ player_id: m.player_id, academy: m.academy })),
              })}
              onDone={(r) => { setSaved(r || {}); setPreview(null); onDone(); }}
            >
              Save academy mappings ({matched.length})
            </Action>
          </div>
        </>
      )}
    </div>
  );
}

function NotFound({ title, rows }) {
  if (!rows.length) return null;
  return (
    <>
      <h4 className="bb-switch-head">{title}</h4>
      <div className="bb-table-wrap bb-scroll">
        <table className="bb-table">
          <thead><tr><th>Row</th><th>Name</th><th>Category</th><th>Academy</th><th>Candidates</th></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={`${r.row ?? i}-${nameOf(r)}`}>
                <td>{r.row ?? i + 1}</td>
                <td>{nameOf(r)}</td>
                <td>{r.category || '—'}</td>
                <td>{r.academy || '—'}</td>
                <td className="bb-muted">
                  {(r.candidates || []).map((c) => `#${c.start_no} ${nameOf(c)}`).join(', ') || r.reason || ''}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

const SORTS = [['total_points', 'Total points'], ['avg_points', 'Avg points'], ['top_n_points', 'Top-N points']];

export function AcademyTable({ rows }) {
  if (!rows.length) return <p className="bb-muted">No academies yet.</p>;
  const num = (v, d = 1) => (v === null || v === undefined ? '—' : Number(v).toFixed(Number.isInteger(v) ? 0 : d));
  return (
    <div className="bb-table-wrap">
      <table className="bb-table">
        <thead>
          <tr><th>Rank</th><th>Academy / school</th><th>Students</th><th>Games</th><th>Total pts</th><th>Avg pts</th><th>Top-N pts</th></tr>
        </thead>
        <tbody>
          {rows.map((a, i) => (
            <tr key={a.academy}>
              <td>{a.rank ?? i + 1}</td>
              <td><strong>{a.academy}</strong></td>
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
  );
}

function AcademyLeaderboard({ tid, reloadKey }) {
  const [category, setCategory] = useState('');
  const [sortBy, setSortBy] = useState('total_points');
  const [topN, setTopN] = useState('4');
  const qs = new URLSearchParams({ sort_by: sortBy });
  if (category) qs.set('category', category);
  if (sortBy === 'top_n_points' && Number(topN) > 0) qs.set('top_n_players', String(Number(topN)));
  const query = qs.toString();
  const state = useLoad(() => api.get(`/api/admin/t/${tid}/academies/leaderboard?${query}`), [tid, query, reloadKey]);
  const categories = state.data?.categories || [];

  return (
    <div className="bb-card">
      <h3>Academy leaderboard (preview)</h3>
      <div className="bb-row">
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort by">
          {SORTS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
        </select>
        {sortBy === 'top_n_points' && (
          <label className="bb-row" style={{ margin: 0 }}>
            <span className="bb-label">Top N players</span>
            <input type="number" min={1} value={topN} onChange={(e) => setTopN(e.target.value)} style={{ width: 70 }} />
          </label>
        )}
      </div>
      <Loading state={state}>{(res) => <AcademyTable rows={res.academies || []} />}</Loading>
    </div>
  );
}
