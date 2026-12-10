import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { portalApi } from './apiClient';
import { useAuth } from './AuthContext';
import AppShell from './AppShell';

export default function TournamentCompanion() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const initialSlug = params.get('slug') || '';
  const initialTid = params.get('tid') || '';

  const [joinInput, setJoinInput] = useState(initialSlug);
  const [joinBusy, setJoinBusy] = useState(false);
  const [joinError, setJoinError] = useState(null);
  const [tournament, setTournament] = useState(initialTid ? { id: initialTid, name: initialSlug || 'Tournament' } : null);

  const [myPlayers, setMyPlayers] = useState([]);
  const [myBoards, setMyBoards] = useState([]);
  const [myResults, setMyResults] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState(null);

  const [playerQuery, setPlayerQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [claimRel, setClaimRel] = useState('parent');
  const [claimMsg, setClaimMsg] = useState(null);
  const [claimError, setClaimError] = useState(null);

  const [parentName, setParentName] = useState(user?.name || '');
  const [consentBusyId, setConsentBusyId] = useState(null);

  const [subDetail, setSubDetail] = useState(null);
  const [subBusy, setSubBusy] = useState(false);
  const [subMsg, setSubMsg] = useState(null);

  useEffect(() => {
    document.title = 'Tournament Parent & Player Companion | Kibitzz';
  }, []);

  useEffect(() => {
    if (user?.name && !parentName) setParentName(user.name);
  }, [user, parentName]);

  const loadTournamentData = useCallback(async (tid) => {
    if (!tid) return;
    setDataLoading(true);
    setDataError(null);
    try {
      const [playersRes, boardsRes, resultsRes] = await Promise.allSettled([
        portalApi.get(`/api/t/${encodeURIComponent(tid)}/my-players`),
        portalApi.get(`/api/t/${encodeURIComponent(tid)}/my-boards`),
        portalApi.get(`/api/t/${encodeURIComponent(tid)}/my-results`),
      ]);
      if (playersRes.status === 'fulfilled') {
        const p = playersRes.value;
        setMyPlayers(Array.isArray(p) ? p : p?.players || p?.claims || []);
      }
      if (boardsRes.status === 'fulfilled') {
        const b = boardsRes.value;
        setMyBoards(Array.isArray(b) ? b : b?.boards || []);
      }
      if (resultsRes.status === 'fulfilled') {
        const r = resultsRes.value;
        setMyResults(Array.isArray(r) ? r : r?.results || []);
      }
    } catch (err) {
      setDataError(err?.message || 'Could not load tournament details.');
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tournament?.id) {
      loadTournamentData(tournament.id);
    }
  }, [tournament?.id, loadTournamentData]);

  const joinTournament = async (e) => {
    e.preventDefault();
    const raw = joinInput.trim();
    if (!raw) return;
    setJoinBusy(true);
    setJoinError(null);
    try {
      const isCode = /^[A-Z0-9]{4,10}$/i.test(raw) && !raw.includes('-');
      const res = await portalApi.post('/api/t/join', isCode ? { code: raw.toUpperCase() } : { slug: raw });
      const tObj = res?.tournament || res;
      setTournament({ id: tObj.id || tObj.tid, name: tObj.name || raw, slug: tObj.slug });
    } catch (err) {
      setJoinError(err?.message || 'Could not find tournament with that code or slug.');
    } finally {
      setJoinBusy(false);
    }
  };

  const searchPlayers = async (e) => {
    e.preventDefault();
    if (!tournament?.id) return;
    setSearching(true);
    setClaimError(null);
    try {
      const qs = new URLSearchParams({ q: playerQuery.trim(), limit: '30', offset: '0' });
      const res = await portalApi.get(`/api/t/${encodeURIComponent(tournament.id)}/players?${qs.toString()}`);
      setSearchResults(Array.isArray(res) ? res : res?.players || []);
    } catch (err) {
      setClaimError(err?.message || 'Player search failed.');
    } finally {
      setSearching(false);
    }
  };

  const claimPlayer = async (player) => {
    if (!tournament?.id) return;
    setClaimError(null);
    setClaimMsg(null);
    try {
      const pid = player.player_id || player.id || player._id;
      await portalApi.post(`/api/t/${encodeURIComponent(tournament.id)}/claims`, {
        player_id: pid,
        relationship: claimRel,
      });
      setClaimMsg(`Submitted ${claimRel} claim for ${player.display_name || player.name}.`);
      loadTournamentData(tournament.id);
    } catch (err) {
      setClaimError(err?.message || 'Could not claim player.');
    }
  };

  const giveConsent = async (claim) => {
    const cid = claim.claim_id || claim.id || claim._id;
    if (!cid || !parentName.trim()) return;
    setConsentBusyId(cid);
    setClaimError(null);
    try {
      await portalApi.post(`/api/claims/${encodeURIComponent(cid)}/parent-consent`, {
        parent_name: parentName.trim(),
      });
      loadTournamentData(tournament.id);
    } catch (err) {
      setClaimError(err?.message || 'Could not record parent consent.');
    } finally {
      setConsentBusyId(null);
    }
  };

  const inspectSubmission = async (board) => {
    if (!tournament?.id) return;
    const bid = board.board_id || board.id;
    if (!bid) return;
    setSubBusy(true);
    setSubMsg(null);
    try {
      const res = await portalApi.get(
        `/api/t/${encodeURIComponent(tournament.id)}/boards/${encodeURIComponent(bid)}/submission`,
      );
      setSubDetail({ board, submission: res?.submission || res });
    } catch (err) {
      setClaimError(err?.message || 'No submission available for this board yet.');
    } finally {
      setSubBusy(false);
    }
  };

  const actOnSubmission = async (action) => {
    const sid = subDetail?.submission?.id || subDetail?.submission?.submission_id;
    if (!sid) return;
    setSubBusy(true);
    setSubMsg(null);
    try {
      await portalApi.post(`/api/submissions/${encodeURIComponent(sid)}/${action}`, {});
      setSubMsg(action === 'confirm' ? 'Submission confirmed.' : 'Submission disputed.');
      setSubDetail(null);
      loadTournamentData(tournament.id);
    } catch (err) {
      setClaimError(err?.message || `Could not ${action} submission.`);
    } finally {
      setSubBusy(false);
    }
  };

  return (
    <AppShell
      eyebrow="Tournament Companion"
      title="Parent & Player Tournament Hub"
      subtitle="Link your child's tournament entry, grant minor leaderboard consent, and follow live boards & results."
      actions={
        <Link to="/leaderboards" className="kp-btn kp-btn-ghost kp-btn-sm">
          View Public Leaderboards →
        </Link>
      }
    >
      <div className="kp-note kp-note-info" style={{ marginBottom: 18 }}>
        <strong>Academy vs. Tournament Parents:</strong> For <strong>Academy Classroom</strong> homework and insights,
        sign into the student's Google account on <Link to="/student">/student</Link>. For{' '}
        <strong>Brilliancy Board Tournaments</strong>, use your own Google account below to claim your child and
        approve leaderboard visibility.
      </div>

      <section className="kp-card">
        <h2 className="kp-h2">1. Open a Tournament</h2>
        <form onSubmit={joinTournament} className="kp-row" style={{ marginTop: 10 }}>
          <input
            type="text"
            className="kp-input"
            style={{ maxWidth: 340 }}
            value={joinInput}
            onChange={(e) => setJoinInput(e.target.value)}
            placeholder="Enter tournament join code or slug"
            required
          />
          <button type="submit" className="kp-btn kp-btn-primary" disabled={joinBusy}>
            {joinBusy ? 'Opening…' : 'Open Tournament'}
          </button>
        </form>
        {joinError && <div className="kp-error" role="alert">{joinError}</div>}
      </section>

      {tournament && (
        <>
          <div className="kp-grid-2">
            <section className="kp-card">
              <div className="kp-card-head">
                <div>
                  <h2 className="kp-h2">2. My Linked Players ({myPlayers.length})</h2>
                  <p className="kp-hint">{tournament.name}</p>
                </div>
                <button
                  type="button"
                  className="kp-btn kp-btn-ghost kp-btn-sm"
                  onClick={() => loadTournamentData(tournament.id)}
                >
                  Refresh
                </button>
              </div>

              {dataLoading && <p className="kp-muted">Loading tournament links…</p>}
              {dataError && <div className="kp-error" role="alert">{dataError}</div>}
              {claimError && <div className="kp-error" role="alert">{claimError}</div>}
              {claimMsg && <div className="kp-note kp-note-good">{claimMsg}</div>}
              {subMsg && <div className="kp-note kp-note-good">{subMsg}</div>}

              {myPlayers.some((p) => p.needs_parent_consent) && (
                <label className="kp-field" style={{ marginTop: 10 }}>
                  <span className="kp-label">Parent / Guardian Full Name (for minor leaderboard consent)</span>
                  <input
                    type="text"
                    className="kp-input"
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                    placeholder="Guardian full name"
                  />
                </label>
              )}

              {!dataLoading && myPlayers.length === 0 ? (
                <p className="kp-muted">No players claimed yet. Search the player list on the right to link a player.</p>
              ) : (
                <div>
                  {myPlayers.map((p, i) => {
                    const cid = p.claim_id || p.id || i;
                    return (
                      <div key={cid} className="kp-list-row">
                        <div>
                          <strong>{p.display_name || p.name}</strong>
                          <div className="kp-hint">
                            {[p.relationship, p.status, p.category].filter(Boolean).join(' · ')}
                          </div>
                        </div>
                        {p.needs_parent_consent && (
                          <button
                            type="button"
                            className="kp-btn kp-btn-gold kp-btn-sm"
                            disabled={consentBusyId === cid || !parentName.trim()}
                            onClick={() => giveConsent(p)}
                          >
                            {consentBusyId === cid ? 'Saving…' : 'Grant Parent Consent'}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="kp-card">
              <h2 className="kp-h2">Find &amp; Claim Player</h2>
              <form onSubmit={searchPlayers} className="kp-row" style={{ marginTop: 10, marginBottom: 14 }}>
                <input
                  type="search"
                  className="kp-input"
                  style={{ flex: 1 }}
                  value={playerQuery}
                  onChange={(e) => setPlayerQuery(e.target.value)}
                  placeholder="Search player name…"
                />
                <select
                  className="kp-select"
                  style={{ width: 'auto' }}
                  value={claimRel}
                  onChange={(e) => setClaimRel(e.target.value)}
                  aria-label="Claim relationship"
                >
                  <option value="parent">Parent</option>
                  <option value="self">Self</option>
                  <option value="coach">Coach</option>
                </select>
                <button type="submit" className="kp-btn kp-btn-dark kp-btn-sm" disabled={searching}>
                  {searching ? 'Searching…' : 'Search'}
                </button>
              </form>

              {searchResults.length > 0 && (
                <div>
                  {searchResults.map((pl) => (
                    <div key={pl.player_id || pl.id} className="kp-list-row">
                      <div>
                        <strong>{pl.display_name || pl.name}</strong>
                        <div className="kp-hint">
                          {[pl.start_no && `#${pl.start_no}`, pl.category, pl.rating && `Rtg ${pl.rating}`].filter(Boolean).join(' · ')}
                        </div>
                      </div>
                      <button type="button" className="kp-btn kp-btn-primary kp-btn-sm" onClick={() => claimPlayer(pl)}>
                        Claim ({claimRel})
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <div className="kp-grid-2">
            <section className="kp-card">
              <h2 className="kp-h2">Live Boards ({myBoards.length})</h2>
              {myBoards.length === 0 ? (
                <p className="kp-muted">No live pairings assigned to your linked players yet.</p>
              ) : (
                <div>
                  {myBoards.map((b, i) => (
                    <div key={b.board_id || b.id || i} className="kp-list-row">
                      <div>
                        <strong>Round {b.round_no} · Board {b.board_no}</strong>
                        <div className="kp-hint">
                          {b.white_name || 'White'} vs {b.black_name || 'Black'}
                          {b.result ? ` · ${b.result}` : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="kp-btn kp-btn-ghost kp-btn-sm"
                        disabled={subBusy}
                        onClick={() => inspectSubmission(b)}
                      >
                        Submission
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {subDetail && (
                <div className="kp-note kp-note-info" style={{ marginTop: 14 }}>
                  <strong>Board {subDetail.board.board_no} Submission</strong>
                  <p className="kp-hint" style={{ margin: '6px 0 10px' }}>
                    Status: {subDetail.submission?.status || 'uploaded'}
                    {subDetail.submission?.result ? ` · Result: ${subDetail.submission.result}` : ''}
                  </p>
                  <div className="kp-row">
                    <button type="button" className="kp-btn kp-btn-primary kp-btn-sm" disabled={subBusy} onClick={() => actOnSubmission('confirm')}>
                      Confirm
                    </button>
                    <button type="button" className="kp-btn kp-btn-danger kp-btn-sm" disabled={subBusy} onClick={() => actOnSubmission('dispute')}>
                      Dispute
                    </button>
                  </div>
                </div>
              )}
            </section>

            <section className="kp-card">
              <h2 className="kp-h2">Results &amp; Brilliancy Standing</h2>
              {myResults.length === 0 ? (
                <p className="kp-muted">No published results yet.</p>
              ) : (
                <div>
                  {myResults.map((r, i) => (
                    <div key={r.id || i} className="kp-list-row">
                      <div>
                        <strong>Round {r.round_no || '—'} · {r.player_name || r.display_name}</strong>
                        <div className="kp-hint">
                          {[r.result, r.accuracy != null && `${Number(r.accuracy).toFixed(1)}% acc`, r.award].filter(Boolean).join(' · ')}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </AppShell>
  );
}

