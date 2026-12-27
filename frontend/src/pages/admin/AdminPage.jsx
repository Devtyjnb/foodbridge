import { useCallback, useEffect, useState } from 'react';
import { getStats, listNgos, reviewNgo } from '../../api/verification.js';
import { getErrorMessage } from '../../api/client.js';

const labels = { donors: 'Donors', pending: 'Pending NGOs', verified: 'Verified NGOs', donations: 'Donations' };

export default function AdminPage() {
  const [status, setStatus] = useState('pending');
  const [stats, setStats] = useState(null);
  const [ngos, setNgos] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(
    () =>
      Promise.all([getStats(), listNgos(status)])
        .then(([newStats, newNgos]) => {
          setStats(newStats);
          setNgos(newNgos);
        })
        .catch((e) => setError(getErrorMessage(e))),
    [status]
  );

  useEffect(() => {
    load();
  }, [load]);

  async function review(id, data) {
    setError('');
    try {
      await reviewNgo(id, data);
    } catch (e) {
      setError(getErrorMessage(e));
    }
    await load();
  }

  function reject(event, id) {
    event.preventDefault();
    const reason = new FormData(event.currentTarget).get('reason');
    review(id, { status: 'rejected', reason });
  }

  return (
    <>
      <h1 className="text-3xl font-bold">Admin dashboard</h1>
      <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Object.entries(labels).map(([key, label]) => (
          <div key={key} className="rounded-xl bg-white p-4">
            <dt className="text-sm">{label}</dt>
            <dd className="text-3xl font-bold text-leaf">{stats?.[key] ?? '…'}</dd>
          </div>
        ))}
      </dl>

      <label className="mt-8 block font-semibold">
        Show{' '}
        <select
          value={status}
          onChange={(e) => { setNgos(null); setStatus(e.target.value); }}
          className="rounded-lg border bg-white px-3 py-2"
        >
          <option value="pending">Pending</option>
          <option value="verified">Verified</option>
          <option value="rejected">Rejected</option>
        </select>
      </label>

      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
      {!ngos && <p className="mt-4">Loading…</p>}
      {ngos?.length === 0 && <p className="mt-4">No {status} applications.</p>}

      <ul className="mt-4 space-y-3">
        {ngos?.map((ngo) => (
          <li key={ngo._id} className="rounded-xl bg-white p-5">
            <h2 className="text-xl font-semibold">{ngo.organizationName}</h2>
            <p>Registration number: {ngo.registrationNumber}</p>
            <p>{ngo.user?.name}, {ngo.user?.email}, {ngo.user?.phone}</p>
            {status === 'rejected' && <p>Reason: {ngo.rejectionReason}</p>}
            {status === 'pending' && (
              <div className="mt-4 space-y-3">
                <button
                  onClick={() => window.confirm('Approve this NGO?') && review(ngo._id, { status: 'verified' })}
                  className="rounded-lg bg-forest px-4 py-2 font-semibold text-white"
                >
                  Approve
                </button>
                <form onSubmit={(e) => reject(e, ngo._id)} className="flex flex-wrap gap-2">
                  <input
                    name="reason"
                    required
                    minLength={5}
                    aria-label="Rejection reason"
                    placeholder="Reason for rejection"
                    className="flex-1 rounded-lg border px-3 py-2"
                  />
                  <button className="rounded-lg border border-red-700 px-4 py-2 font-semibold text-red-700">Reject</button>
                </form>
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}