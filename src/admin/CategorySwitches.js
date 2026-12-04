import { useState } from 'react';
import { api } from './api';
import { ErrorText } from './ui';

const AWARDS = [
  ['live_standings', 'Live standings'],
  ['best_game', 'Best game'],
  ['brilliant_move', 'Brilliant move'],
  ['comeback', 'Comeback'],
  ['clean_game', 'Clean game'],
];
// Live standings come from chess-results; they stay off until an organiser turns them on
const OFF_BY_DEFAULT = ['live_standings'];
const shownByDefault = (a) => !OFF_BY_DEFAULT.includes(a);
// Category boards, set per award
const GROUPS = [
  ['category', 'Age categories', 'U10, U12…'],
  ['girls', "Girls'", 'F09, F11…'],
  ['women', 'Women', ''],
  ['rating_band', 'Rating bands', ''],
];
// Before boards were set per award, only these two had category boards
const HAD_CATEGORIES = ['best_game', 'brilliant_move'];
const DIFFICULTIES = [
  ['hard', 'Hard', 'Strict (default)'],
  ['medium', 'Medium', 'Balanced: pawn sacrifices and smaller gaps count'],
  ['easy', 'Easy', 'Juniors and beginners: no sacrifice needed, 1-ply comeback'],
];

function initialState(cfg = {}) {
  const groupTypes = cfg.group_types || {};
  return {
    awards: cfg.awards || {},
    // Overall per award; an award not set yet follows the old tournament-wide Overall switch
    overall_awards: Object.fromEntries(AWARDS.map(([a]) => [a, cfg.overall_awards?.[a] ?? groupTypes.overall ?? true])),
    // Category boards per award; not set yet: Best game and Brilliant move follow the old
    // tournament-wide switches, Comeback and Clean game start as one board (off)
    award_group_types: Object.fromEntries(AWARDS.map(([a]) => [a, Object.fromEntries(GROUPS.map(([g]) => [
      g,
      cfg.award_group_types?.[a]?.[g] ?? (HAD_CATEGORIES.includes(a) ? groupTypes[g] ?? true : false),
    ]))])),
    difficulty: cfg.difficulty || 'hard',
    // Off until an organiser allows it: academy standings are not shown publicly by default
    show_academies: cfg.show_academies === true,
  };
}

// Merges per-award maps one level deep, so a partial answer doesn't drop the other awards
const mergeAwards = (base, ...parts) => {
  const out = { ...base };
  parts.forEach((p) => Object.entries(p || {}).forEach(([a, v]) => {
    out[a] = v && typeof v === 'object' ? { ...(out[a] || {}), ...v } : v;
  }));
  return out;
};

function Switch({ checked, disabled, onChange, label, title }) {
  return (
    <label className={`bb-switch${disabled ? ' off' : ''}`} title={title} style={{ margin: 0 }}>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={onChange} aria-label={label} />
      <span className="bb-switch-track" aria-hidden="true" />
    </label>
  );
}

export default function CategorySwitches({ tour }) {
  const [state, setState] = useState(() => initialState(tour.award_config_effective));
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);

  const save = async (key, body) => {
    setBusy(key);
    setError(null);
    try {
      const res = (await api.post(`/api/admin/t/${tour.id}/award-switches`, body)) || {};
      setState((s) => ({
        ...s,
        awards: { ...s.awards, ...(body.awards || {}), ...(res.awards || {}) },
        overall_awards: mergeAwards(s.overall_awards, body.overall_awards, res.overall_awards),
        award_group_types: mergeAwards(s.award_group_types, body.award_group_types, res.award_group_types),
        difficulty: res.difficulty || body.difficulty || s.difficulty,
        show_academies: res.show_academies ?? body.show_academies ?? s.show_academies,
      }));
    } catch (e) {
      setError(e);
    } finally {
      setBusy(null);
    }
  };

  const toggleAward = (a) => save(`award:${a}`, { awards: { [a]: !(state.awards[a] ?? shownByDefault(a)) } });
  const toggleOverall = (a) => save(`overall:${a}`, { overall_awards: { [a]: !state.overall_awards[a] } });
  const toggleGroup = (a, g) => save(`${a}:${g}`, { award_group_types: { [a]: { [g]: !state.award_group_types[a][g] } } });
  const toggleAcademies = () => save('show_academies', { show_academies: !state.show_academies });
  const setDifficulty = (d) => d !== state.difficulty && save('difficulty', { difficulty: d });

  return (
    <div className="bb-card">
      <h3>Leaderboard categories</h3>
      <p className="bb-muted">
        Turn these on or off at any time. Nothing is deleted: the public leaderboard follows within about a minute, for every
        round, and anything you turn back on returns as it was.
      </p>

      <div className="bb-table-wrap" style={{ marginTop: 10 }}>
        <table className="bb-table">
          <thead>
            <tr>
              <th>Award</th>
              <th>Shown</th>
              <th>Overall<div className="bb-hint">everyone, one board</div></th>
              {GROUPS.map(([g, label, hint]) => (
                <th key={g}>{label}{hint && <div className="bb-hint">{hint}</div>}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {AWARDS.map(([a, label]) => {
              const on = state.awards[a] ?? shownByDefault(a);
              const overall = state.overall_awards[a];
              const groups = state.award_group_types[a];
              return (
                <tr key={a}>
                  <td>
                    <strong>{label}</strong>
                    {a === 'live_standings' && <div className="bb-hint">points table from chess-results</div>}
                  </td>
                  <td><Switch checked={on} disabled={!!busy} onChange={() => toggleAward(a)} label={`Show ${label}`} /></td>
                  <td>
                    <Switch checked={overall} disabled={!on || !!busy} onChange={() => toggleOverall(a)} label={`${label}: Overall`} />
                  </td>
                  {GROUPS.map(([g, gLabel]) => {
                    // Overall replaces the category boards; girls' boards are age categories too
                    const why = !on ? 'Award is off'
                      : overall ? 'Overall is on: it replaces the category boards'
                        : g === 'girls' && !groups.category ? 'Needs age categories on' : '';
                    return (
                      <td key={g}>
                        <Switch
                          checked={groups[g] && !overall}
                          disabled={!!why || !!busy}
                          title={why}
                          onChange={() => toggleGroup(a, g)}
                          label={`${label}: ${gLabel}`}
                        />
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="bb-muted" style={{ marginTop: 8 }}>
        <strong>Live standings</strong> show the points table read from chess-results, refreshed every few minutes, as
        the first slide of the public carousel. Overall merges every section into one table; the category switches show
        each age group, Women or rating band as its own table.
      </p>
      <p className="bb-muted" style={{ marginTop: 8 }}>
        With <strong>Overall</strong> on, that award has a single board ranking every player together (Open included): no
        Open board and no category boards, whatever the category switches say. With it off, Open (players without an age
        category, seniors included) is the main board, with the category boards switched on beside it; players in a
        category that is off are not in Open, so they drop out of that award. Girls in F09, F11… are also on the mixed U09,
        U11… boards, so turning girls' boards off only removes the girls-only boards.
      </p>

      <div className="bb-grid2" style={{ marginTop: 14 }}>
        <div>
          <h4 className="bb-switch-head">Brilliant move and Comeback difficulty</h4>
          <div className="bb-row" role="radiogroup" aria-label="Brilliant and comeback difficulty" style={{ marginTop: 6 }}>
            {DIFFICULTIES.map(([key, label, hint]) => (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={state.difficulty === key}
                title={hint}
                className={`bb-btn bb-btn-sm ${state.difficulty === key ? 'bb-btn-primary' : 'bb-btn-ghost'}`}
                disabled={!!busy}
                onClick={() => setDifficulty(key)}
              >
                {label}
              </button>
            ))}
            <span className="bb-muted">{DIFFICULTIES.find(([k]) => k === state.difficulty)?.[2]}</span>
          </div>
          <p className="bb-hint" style={{ marginTop: 6 }}>
            Applies to newly analysed games. For games already analysed, click Re-run on them in the round's page (Rounds tab).
          </p>
        </div>
        <div>
          <h4 className="bb-switch-head">Academies / schools</h4>
          <div className="bb-switches">
            <label className="bb-switch">
              <input type="checkbox" checked={state.show_academies} disabled={!!busy} onChange={toggleAcademies} />
              <span className="bb-switch-track" aria-hidden="true" />
              Show the academy leaderboard on the public page
            </label>
          </div>
          <p className="bb-muted" style={{ marginTop: 8 }}>
            Off by default. When on, an Academies slide joins the public carousel once players have academies (Players tab).
          </p>
        </div>
      </div>
      <ErrorText error={error} />
    </div>
  );
}
