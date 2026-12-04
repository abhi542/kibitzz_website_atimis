import { useState } from 'react';
import { api } from './api';
import { Action } from './ui';

// chess-results writes dates and times in several ways, and "unknown" when it has none.
// Bring them to what <input type=date|time> takes; anything unreadable becomes blank
// (and is flagged), keeping the original to show beside it.
const BLANK = /^(unknown|tbd|tba|n\/?a|-+|\?+)?$/i;

export function toIsoDate(raw) {
  const v = String(raw ?? '').trim();
  if (BLANK.test(v)) return '';
  let m = v.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  m = v.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return null;
}

export function toTime(raw) {
  const v = String(raw ?? '').trim();
  if (BLANK.test(v)) return '';
  const m = v.match(/^(\d{1,2})[:.h](\d{2})/i);
  if (m && Number(m[1]) < 24 && Number(m[2]) < 60) return `${m[1].padStart(2, '0')}:${m[2]}`;
  return null;
}

const toRow = (r, i) => {
  const date = toIsoDate(r.date);
  const time = toTime(r.time);
  return {
    id: `${r.round_no ?? i}-${i}`,
    round_no: r.round_no ?? i + 1,
    date: date || '',
    time: time || '',
    note: r.note || '',
    raw_date: date === null ? String(r.date) : null,
    raw_time: time === null ? String(r.time) : null,
  };
};

export default function Schedule({ tour, onSaved }) {
  const [rows, setRows] = useState(() => (tour.schedule || []).map(toRow));
  const [dirty, setDirty] = useState(false);
  const [fetched, setFetched] = useState(null);
  const [url, setUrl] = useState('');

  const edit = (id, field, value) => {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, [field]: value, ...(field === 'date' ? { raw_date: null } : {}), ...(field === 'time' ? { raw_time: null } : {}) } : r)));
    setDirty(true);
  };
  const remove = (id) => { setRows((rs) => rs.filter((r) => r.id !== id)); setDirty(true); };
  const add = () => {
    setRows((rs) => {
      const next = rs.length ? Math.max(...rs.map((r) => Number(r.round_no) || 0)) + 1 : 1;
      return [...rs, { id: `new-${Date.now()}`, round_no: next, date: '', time: '', note: '', raw_date: null, raw_time: null }];
    });
    setDirty(true);
  };

  const rounds = rows.map((r) => Number(r.round_no));
  const duplicate = rounds.filter((n, i) => rounds.indexOf(n) !== i);
  const invalid = rows.some((r) => !(Number(r.round_no) >= 1)) || duplicate.length > 0;
  const missing = rows.filter((r) => !r.date || !r.time).length;

  const save = () => {
    const schedule = [...rows]
      .sort((a, b) => Number(a.round_no) - Number(b.round_no))
      .map((r) => ({ round_no: Number(r.round_no), date: r.date || null, time: r.time || null, note: r.note.trim() }));
    return api.post(`/api/admin/t/${tour.id}/schedule`, { schedule });
  };

  return (
    <div className="bb-card">
      <h3>Round schedule</h3>
      <p className="bb-muted">
        Shown on the public leaderboard page. Fetch it from chess-results, fill in anything it doesn't know, then save.
      </p>

      <div className="bb-row" style={{ marginTop: 10 }}>
        <input
          type="url"
          placeholder={tour.chess_results_url ? 'chess-results link (optional, uses the saved one)' : 'chess-results link'}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          style={{ width: 340 }}
        />
        <Action
          kind="ghost"
          confirm={dirty ? 'Replace the rows below with the schedule from chess-results? Unsaved edits are lost.' : undefined}
          run={() => api.post(`/api/admin/t/${tour.id}/schedule/fetch`, url.trim() ? { url: url.trim() } : {})}
          onDone={(res) => {
            setRows((res?.schedule || []).map(toRow));
            setFetched(res);
            setDirty(true);
          }}
        >
          Fetch from chess-results
        </Action>
      </div>

      {fetched && (
        <p className={`bb-note ${fetched.has_unknown ? 'bb-note-warn' : 'bb-note-info'}`}>
          {fetched.has_unknown
            ? 'chess-results has no date or time for some rounds. Fill in the highlighted cells, then save.'
            : 'Fetched. Check the rounds below, then save.'}
        </p>
      )}

      {rows.length === 0 ? (
        <p className="bb-muted" style={{ marginTop: 10 }}>No schedule yet.</p>
      ) : (
        <div className="bb-table-wrap" style={{ marginTop: 10 }}>
          <table className="bb-table">
            <thead>
              <tr><th>Round</th><th>Date</th><th>Time</th><th>Note</th><th></th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className={!r.date || !r.time ? 'bb-flag' : ''}>
                  <td>
                    <input
                      type="number"
                      min={1}
                      value={r.round_no}
                      onChange={(e) => edit(r.id, 'round_no', e.target.value)}
                      style={{ width: 70 }}
                      aria-label="Round number"
                      aria-invalid={duplicate.includes(Number(r.round_no))}
                    />
                  </td>
                  <td>
                    <input type="date" value={r.date} onChange={(e) => edit(r.id, 'date', e.target.value)} aria-label={`Round ${r.round_no} date`} />
                    {r.raw_date && <div className="bb-hint">chess-results: {r.raw_date}</div>}
                  </td>
                  <td>
                    <input type="time" value={r.time} onChange={(e) => edit(r.id, 'time', e.target.value)} aria-label={`Round ${r.round_no} time`} />
                    {r.raw_time && <div className="bb-hint">chess-results: {r.raw_time}</div>}
                  </td>
                  <td>
                    <input type="text" value={r.note} placeholder="e.g. Prize distribution after" onChange={(e) => edit(r.id, 'note', e.target.value)} style={{ width: 240 }} aria-label={`Round ${r.round_no} note`} />
                  </td>
                  <td>
                    <button type="button" className="bb-btn bb-btn-ghost bb-btn-sm" onClick={() => remove(r.id)} aria-label={`Remove round ${r.round_no}`}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="bb-row" style={{ marginTop: 10 }}>
        <button type="button" className="bb-btn bb-btn-ghost" onClick={add}>Add round</button>
        <Action
          disabled={!dirty || invalid}
          run={save}
          onDone={() => { setDirty(false); setFetched(null); onSaved && onSaved(); }}
        >
          Save schedule
        </Action>
        {duplicate.length > 0 && <span className="bb-error">Round {duplicate[0]} is listed twice.</span>}
        {!duplicate.length && missing > 0 && (
          <span className="bb-muted">{missing} round{missing === 1 ? '' : 's'} without a date or time: shown as TBD.</span>
        )}
        {dirty && !invalid && <span className="bb-muted">Unsaved changes</span>}
      </div>
    </div>
  );
}
