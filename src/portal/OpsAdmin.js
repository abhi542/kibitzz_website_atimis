import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { portalApi } from './apiClient';
import AppShell from './AppShell';

export default function OpsAdmin() {
  const [listState, setListState] = useState({ loading: true, data: null, error: null });
  const [form, setForm] = useState({
    name: '',
    coach_name: '',
    owner_email: '',
    phone_number: '',
    contact_email: '',
    website: '',
    address: '',
  });
  const [createBusy, setCreateBusy] = useState(false);
  const [createMsg, setCreateMsg] = useState(null);
  const [createError, setCreateError] = useState(null);

  const [detailModal, setDetailModal] = useState(null); // { loading, data, error }
  const [editModal, setEditModal] = useState(null); // { id, name, owner_email, contact_email, phone_number, website, address, is_active }
  const [editBusy, setEditBusy] = useState(false);
  const [editError, setEditError] = useState(null);
  const [actionBusyId, setActionBusyId] = useState(null);

  useEffect(() => {
    document.title = 'Platform Ops — Academies | Kibitzz';
  }, []);

  const loadAcademies = useCallback(() => {
    setListState((s) => ({ ...s, loading: true, error: null }));
    portalApi
      .get('/api/enterprise/academies')
      .then((data) => setListState({ loading: false, data, error: null }))
      .catch((error) => setListState({ loading: false, data: null, error }));
  }, []);

  useEffect(() => {
    loadAcademies();
  }, [loadAcademies]);

  const academies = Array.isArray(listState.data)
    ? listState.data
    : listState.data?.academies || listState.data?.items || [];
  const totalStudents =
    listState.data?.total_students ??
    academies.reduce((sum, a) => sum + (Number(a.student_count ?? a.students_count ?? 0) || 0), 0);

  const provisionAcademy = async (e) => {
    e.preventDefault();
    setCreateBusy(true);
    setCreateError(null);
    setCreateMsg(null);
    try {
      const res = await portalApi.post('/api/enterprise/academy', {
        name: form.name.trim(),
        coach_name: form.coach_name.trim() || undefined,
        owner_email: form.owner_email.trim(),
        phone_number: form.phone_number.trim() || undefined,
        contact_email: form.contact_email.trim() || undefined,
        website: form.website.trim() || undefined,
        address: form.address.trim() || undefined,
      });
      setCreateMsg(
        `Provisioned ${res?.name || form.name}! Join code: ${res?.join_code || '—'}${res?.owner_invite_link ? ` · Invite: ${res.owner_invite_link}` : ''}`,
      );
      setForm({ name: '', coach_name: '', owner_email: '', phone_number: '', contact_email: '', website: '', address: '' });
      loadAcademies();
    } catch (err) {
      setCreateError(err?.message || 'Could not provision academy.');
    } finally {
      setCreateBusy(false);
    }
  };

  const openDetails = async (academy) => {
    const id = academy.id || academy._id || academy.academy_id;
    setDetailModal({ loading: true, data: null, error: null });
    try {
      const data = await portalApi.get(`/api/enterprise/academy/${encodeURIComponent(id)}`);
      setDetailModal({ loading: false, data, error: null });
    } catch (err) {
      setDetailModal({ loading: false, data: null, error: err });
    }
  };

  const openEdit = (a) => {
    setEditError(null);
    setEditModal({
      id: a.id || a._id || a.academy_id,
      name: a.name || '',
      owner_email: a.owner_email || '',
      contact_email: a.contact_email || '',
      phone_number: a.phone_number || '',
      website: a.website || '',
      address: a.address || '',
      is_active: a.is_active !== false,
    });
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    if (!editModal) return;
    setEditBusy(true);
    setEditError(null);
    try {
      await portalApi.put(`/api/enterprise/academy/${encodeURIComponent(editModal.id)}`, {
        name: editModal.name.trim(),
        owner_email: editModal.owner_email.trim() || undefined,
        contact_email: editModal.contact_email.trim() || undefined,
        phone_number: editModal.phone_number.trim() || undefined,
        website: editModal.website.trim() || undefined,
        address: editModal.address.trim() || undefined,
        is_active: !!editModal.is_active,
      });
      setEditModal(null);
      loadAcademies();
    } catch (err) {
      setEditError(err?.message || 'Could not update academy.');
    } finally {
      setEditBusy(false);
    }
  };

  const toggleStatus = async (a) => {
    const id = a.id || a._id || a.academy_id;
    const nextActive = a.is_active === false;
    setActionBusyId(id);
    try {
      await portalApi.put(`/api/enterprise/academy/${encodeURIComponent(id)}/status`, { is_active: nextActive });
      loadAcademies();
    } catch (err) {
      window.alert(err?.message || 'Could not toggle status.');
    } finally {
      setActionBusyId(null);
    }
  };

  const deleteAcademy = async (a) => {
    const id = a.id || a._id || a.academy_id;
    if (!window.confirm(`Delete academy "${a.name}" and unlink its users, invites, and requests?`)) return;
    setActionBusyId(id);
    try {
      await portalApi.del(`/api/enterprise/academy/${encodeURIComponent(id)}`);
      loadAcademies();
    } catch (err) {
      window.alert(err?.message || 'Could not delete academy.');
    } finally {
      setActionBusyId(null);
    }
  };

  return (
    <AppShell
      eyebrow="Super Admin Control"
      title="Academy Platform Operations"
      subtitle="Provision new enterprise academy tenants, inspect rosters, and manage tenant status."
      actions={
        <div className="kp-row">
          <Link to="/coach" className="kp-btn kp-btn-ghost kp-btn-sm">Coach Classroom</Link>
          <Link to="/student" className="kp-btn kp-btn-ghost kp-btn-sm">Student Classroom</Link>
        </div>
      }
    >
      <div className="kp-grid-3" style={{ marginBottom: 18 }}>
        <div className="kp-stat">
          <div className="kp-stat-label">Enterprise Academies</div>
          <div className="kp-stat-val">{academies.length}</div>
          <div className="kp-stat-sub">Provisioned tenants</div>
        </div>
        <div className="kp-stat">
          <div className="kp-stat-label">Total Enrolled Students</div>
          <div className="kp-stat-val">{totalStudents}</div>
          <div className="kp-stat-sub">Across all academies</div>
        </div>
        <div className="kp-stat">
          <div className="kp-stat-label">Active Tenants</div>
          <div className="kp-stat-val">{academies.filter((a) => a.is_active !== false).length}</div>
          <div className="kp-stat-sub">Live on Kibitzz</div>
        </div>
      </div>

      <form className="kp-card" onSubmit={provisionAcademy}>
        <div className="kp-eyebrow">Provision New Enterprise Academy</div>
        <h2 className="kp-h2">Create Academy Tenant</h2>
        <div className="kp-grid-3" style={{ marginTop: 12 }}>
          <label className="kp-field">
            <span className="kp-label">Academy Name *</span>
            <input type="text" className="kp-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. The Chess Square" required />
          </label>
          <label className="kp-field">
            <span className="kp-label">Head Coach Name</span>
            <input type="text" className="kp-input" value={form.coach_name} onChange={(e) => setForm({ ...form, coach_name: e.target.value })} placeholder="e.g. GM Abhinav Bhatt" />
          </label>
          <label className="kp-field">
            <span className="kp-label">Head Coach (Owner) Email *</span>
            <input type="email" className="kp-input" value={form.owner_email} onChange={(e) => setForm({ ...form, owner_email: e.target.value })} placeholder="coach@example.com" required />
          </label>
        </div>
        <div className="kp-grid-4">
          <label className="kp-field">
            <span className="kp-label">Coach Phone Number</span>
            <input type="text" className="kp-input" value={form.phone_number} onChange={(e) => setForm({ ...form, phone_number: e.target.value })} />
          </label>
          <label className="kp-field">
            <span className="kp-label">Public Contact Email</span>
            <input type="email" className="kp-input" value={form.contact_email} onChange={(e) => setForm({ ...form, contact_email: e.target.value })} />
          </label>
          <label className="kp-field">
            <span className="kp-label">Academy Website URL</span>
            <input type="url" className="kp-input" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="https://..." />
          </label>
          <label className="kp-field">
            <span className="kp-label">City / Location</span>
            <input type="text" className="kp-input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="e.g. Bangalore, India" />
          </label>
        </div>
        {createMsg && <div className="kp-note kp-note-good">{createMsg}</div>}
        {createError && <div className="kp-error" role="alert">{createError}</div>}
        <button type="submit" className="kp-btn kp-btn-gold" disabled={createBusy || !form.name.trim() || !form.owner_email.trim()}>
          {createBusy ? 'Provisioning…' : '+ Provision Academy Tenant'}
        </button>
      </form>

      <section className="kp-card">
        <div className="kp-card-head">
          <div>
            <h2 className="kp-h2">Managed Academies</h2>
            <p className="kp-hint">Configure tenant parameters, inspect rosters, or toggle status</p>
          </div>
          <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={loadAcademies}>Refresh</button>
        </div>

        {listState.loading && !listState.data && <p className="kp-muted">Loading academies…</p>}
        {listState.error && <div className="kp-error" role="alert">{listState.error.message}</div>}

        {academies.length > 0 && (
          <div className="kp-table-wrap">
            <table className="kp-table">
              <thead>
                <tr>
                  <th>Academy Name</th>
                  <th>Head Coach Email</th>
                  <th>Status</th>
                  <th>Website</th>
                  <th>Students</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {academies.map((a) => {
                  const id = a.id || a._id || a.academy_id;
                  const active = a.is_active !== false;
                  return (
                    <tr key={id}>
                      <td><strong>{a.name}</strong></td>
                      <td>{a.owner_email || '—'}</td>
                      <td>
                        <span className={`kp-badge ${active ? 'kp-badge-good' : 'kp-badge-bad'}`}>
                          {active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>{a.website ? <a href={a.website} target="_blank" rel="noreferrer">{a.website}</a> : '—'}</td>
                      <td>{a.student_count ?? a.students_count ?? '—'}</td>
                      <td>
                        <div className="kp-row" style={{ gap: 6 }}>
                          <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={() => openDetails(a)}>View</button>
                          <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={() => openEdit(a)}>Edit</button>
                          <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" disabled={actionBusyId === id} onClick={() => toggleStatus(a)}>
                            {active ? 'Deactivate' : 'Activate'}
                          </button>
                          <button type="button" className="kp-btn kp-btn-danger kp-btn-sm" disabled={actionBusyId === id} onClick={() => deleteAcademy(a)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {detailModal && (
        <div className="kp-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setDetailModal(null)}>
          <div className="kp-modal" style={{ maxWidth: 700 }} role="dialog" aria-modal="true">
            <div className="kp-card-head">
              <div>
                <div className="kp-eyebrow">Tenant Parameters</div>
                <h2 className="kp-h2">{detailModal.data?.name || detailModal.data?.academy?.name || 'Academy Details'}</h2>
              </div>
              <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={() => setDetailModal(null)}>Close</button>
            </div>
            {detailModal.loading && <p className="kp-muted">Loading academy details…</p>}
            {detailModal.error && <div className="kp-error" role="alert">{detailModal.error.message}</div>}
            {detailModal.data && (() => {
              const ac = detailModal.data.academy || detailModal.data;
              const roster = detailModal.data.students || ac.students || [];
              return (
                <>
                  <div className="kp-grid-3" style={{ marginBottom: 14 }}>
                    <div className="kp-stat"><div className="kp-stat-label">Join Code</div><div className="kp-stat-val" style={{ fontSize: 18 }}>{ac.join_code || '—'}</div></div>
                    <div className="kp-stat"><div className="kp-stat-label">Students</div><div className="kp-stat-val" style={{ fontSize: 18 }}>{roster.length}</div></div>
                    <div className="kp-stat"><div className="kp-stat-label">Owner</div><div className="kp-stat-val" style={{ fontSize: 15 }}>{ac.owner_email || '—'}</div></div>
                  </div>
                  {roster.length > 0 && (
                    <div className="kp-table-wrap">
                      <table className="kp-table">
                        <thead><tr><th>Name</th><th>Email</th><th>Batch</th><th>Level</th><th>Status</th></tr></thead>
                        <tbody>
                          {roster.map((st, idx) => (
                            <tr key={st.id || idx}>
                              <td>{st.name || st.student_name}</td>
                              <td>{st.email}</td>
                              <td>{st.batch || '—'}</td>
                              <td>{st.level || '—'}</td>
                              <td>{st.status || 'active'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        </div>
      )}

      {editModal && (
        <div className="kp-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setEditModal(null)}>
          <form className="kp-modal" role="dialog" aria-modal="true" onSubmit={saveEdit}>
            <div className="kp-card-head">
              <h2 className="kp-h2">Edit Tenant: {editModal.name}</h2>
              <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={() => setEditModal(null)}>Close</button>
            </div>
            <label className="kp-field"><span className="kp-label">Academy Name</span><input type="text" className="kp-input" value={editModal.name} onChange={(e) => setEditModal({ ...editModal, name: e.target.value })} required /></label>
            <label className="kp-field"><span className="kp-label">Owner Email</span><input type="email" className="kp-input" value={editModal.owner_email} onChange={(e) => setEditModal({ ...editModal, owner_email: e.target.value })} /></label>
            <label className="kp-field"><span className="kp-label">Contact Email</span><input type="email" className="kp-input" value={editModal.contact_email} onChange={(e) => setEditModal({ ...editModal, contact_email: e.target.value })} /></label>
            <label className="kp-field"><span className="kp-label">Phone Number</span><input type="text" className="kp-input" value={editModal.phone_number} onChange={(e) => setEditModal({ ...editModal, phone_number: e.target.value })} /></label>
            <label className="kp-field"><span className="kp-label">Website</span><input type="url" className="kp-input" value={editModal.website} onChange={(e) => setEditModal({ ...editModal, website: e.target.value })} /></label>
            <label className="kp-field"><span className="kp-label">Address</span><input type="text" className="kp-input" value={editModal.address} onChange={(e) => setEditModal({ ...editModal, address: e.target.value })} /></label>
            {editError && <div className="kp-error" role="alert">{editError}</div>}
            <div className="kp-row">
              <button type="submit" className="kp-btn kp-btn-primary" disabled={editBusy}>{editBusy ? 'Saving…' : 'Save Changes'}</button>
              <button type="button" className="kp-btn kp-btn-ghost" onClick={() => setEditModal(null)}>Cancel</button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}

