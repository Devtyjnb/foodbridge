import { useCallback, useState } from 'react';
import StatusBadge from '../../components/donation/StatusBadge.jsx';
import { useList } from '../../hooks/useList.js';
import { api } from '../../api/client.js';

const select = 'rounded-lg border bg-white px-3 py-2';
const danger = 'text-sm font-semibold text-red-700 underline';

function useAdminList(path, key, param, value) {
  const loader = useCallback(
    () => api.get(`/admin/${path}`, { params: { [param]: value } }).then((r) => r.data[key]),
    [path, key, param, value]
  );
  return useList(loader);
}

function Frame({ value, onChange, options, error, items, children }) {
  return (
    <>
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label="Filter" className={select}>
        {options.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
      </select>
      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
      {!items && <p className="mt-4">Loading…</p>}
      {items?.length === 0 && <p className="mt-4">Nothing here.</p>}
      <ul className="mt-4 space-y-3">{children}</ul>
    </>
  );
}

const toggle = (run, user) => {
  const accountStatus = user.accountStatus === 'suspended' ? 'active' : 'suspended';
  if (window.confirm(`Set ${user.name} to ${accountStatus}?`)) {
    run(() => api.patch(`/admin/users/${user._id}`, { accountStatus }));
  }
};

const remove = (run, id) => {
  const reason = window.prompt('Why remove this listing?');
  if (reason !== null) run(() => api.patch(`/admin/donations/${id}/remove`, { reason }));
};

export function Users() {
  const [role, setRole] = useState('donor');
  const { items, error, run } = useAdminList('users', 'users', 'role', role);

  return (
    <Frame value={role} onChange={setRole} options={[['donor', 'Donors'], ['ngo', 'NGOs']]} error={error} items={items}>
      {items?.map((u) => (
        <li key={u._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4">
          <div>
            <p className="font-semibold">{u.name} {u.accountStatus === 'suspended' && <span className="text-red-700">(suspended)</span>}</p>
            <p className="text-sm">{u.email} · {u.phone}</p>
          </div>
          <button onClick={() => toggle(run, u)} className={danger}>{u.accountStatus === 'suspended' ? 'Reactivate' : 'Suspend'}</button>
        </li>
      ))}
    </Frame>
  );
}

export function Donations() {
  const [status, setStatus] = useState('');
  const { items, error, run } = useAdminList('donations', 'donations', 'status', status);
  const options = ['', 'available', 'claimed', 'pickup_confirmed', 'completed', 'cancelled', 'expired'].map((s) => [s, s.replace('_', ' ') || 'All statuses']);

  return (
    <Frame value={status} onChange={setStatus} options={options} error={error} items={items}>
      {items?.map((d) => (
        <li key={d._id} className="flex gap-4 rounded-xl bg-white p-4">
          {d.images[0] && <img src={d.images[0].url} alt="" className="h-16 w-16 rounded-lg object-cover" />}
          <div className="flex-1">
            <p className="font-semibold">{d.foodName}</p>
            <p className="text-sm">{d.description}</p>
            <p className="text-sm">{d.donor?.name} · {d.donor?.email}</p>
            {['available', 'claimed'].includes(d.status) && <button onClick={() => remove(run, d._id)} className={danger}>Remove listing</button>}
          </div>
          <div><StatusBadge status={d.status} /></div>
        </li>
      ))}
    </Frame>
  );
}

export function Reports() {
  const [status, setStatus] = useState('open');
  const { items, error, run } = useAdminList('reports', 'reports', 'status', status);

  function resolve(id) {
    const resolution = window.prompt('What did you do about it?');
    if (resolution !== null) run(() => api.patch(`/admin/reports/${id}`, { resolution }));
  }

  return (
    <Frame value={status} onChange={setStatus} options={[['open', 'Open'], ['resolved', 'Resolved']]} error={error} items={items}>
      {items?.map((r) => (
        <li key={r._id} className="rounded-xl bg-white p-4 text-sm">
          <p className="text-base font-semibold">{r.reason}</p>
          <p>About the {r.about}: {r.donation?.foodName}</p>
          <p>By {r.reporter?.name} ({r.reporter?.email})</p>
          <p>Reported user: {r.reportedUser?.name} ({r.reportedUser?.accountStatus})</p>
          {r.resolution && <p>Resolution: {r.resolution}</p>}
          {r.status === 'open' && (
            <div className="mt-2 flex flex-wrap gap-4">
              {r.reportedUser && <button onClick={() => toggle(run, r.reportedUser)} className={danger}>Suspend or reactivate user</button>}
              {['available', 'claimed'].includes(r.donation?.status) && <button onClick={() => remove(run, r.donation._id)} className={danger}>Remove listing</button>}
              <button onClick={() => resolve(r._id)} className="font-semibold underline">Mark resolved</button>
            </div>
          )}
        </li>
      ))}
    </Frame>
  );
}