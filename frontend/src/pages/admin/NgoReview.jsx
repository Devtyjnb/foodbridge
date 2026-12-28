import { useCallback, useState } from 'react';
import { useList } from '../../hooks/useList.js';
import { listNgos, reviewNgo } from '../../api/verification.js';

export default function NgoReview() {
  const [status, setStatus] = useState('pending');
  const loader = useCallback(() => listNgos(status), [status]);
  const { items, error, run } = useList(loader);

  function reject(id) {
    const reason = window.prompt('Reason for rejection');
    if (reason !== null) run(() => reviewNgo(id, { status: 'rejected', reason }));
  }

  return (
    <>
      <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status" className="rounded-lg border bg-white px-3 py-2">
        <option value="pending">Pending</option>
        <option value="verified">Verified</option>
        <option value="rejected">Rejected</option>
      </select>
      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
      {items?.length === 0 && <p className="mt-4">No applications here.</p>}
      <ul className="mt-4 space-y-3">
        {items?.map((ngo) => (
          <li key={ngo._id} className="rounded-xl bg-white p-4">
            <h2 className="font-semibold">{ngo.organizationName}</h2>
            <p className="text-sm">Registration: {ngo.registrationNumber}</p>
            <p className="text-sm">{ngo.user?.name} · {ngo.user?.email} · {ngo.user?.phone}</p>
            {ngo.verificationStatus === 'pending' && (
              <div className="mt-3 flex gap-3">
                <button onClick={() => window.confirm('Approve this NGO?') && run(() => reviewNgo(ngo._id, { status: 'verified' }))} className="rounded-lg bg-forest px-4 py-2 text-sm font-semibold text-white">Approve</button>
                <button onClick={() => reject(ngo._id)} className="text-sm font-semibold text-red-700 underline">Reject</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}