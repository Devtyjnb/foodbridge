import { useCallback } from 'react';
import { useList } from '../../hooks/useList.js';
import { getStats } from '../../api/verification.js';

const labels = { donors: 'Donors', verified: 'Verified NGOs', pending: 'Pending NGOs', openReports: 'Open reports', kg: 'Kg rescued' };

function Bars({ title, rows }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <section className="rounded-xl bg-white p-5">
      <h2 className="font-semibold">{title}</h2>
      {!rows.length && <p className="mt-2 text-sm">No data yet.</p>}
      {rows.map((r) => (
        <div key={r._id} className="mt-3 text-sm">
          <p className="flex justify-between capitalize"><span>{r._id?.replace('_', ' ')}</span><span>{r.count}</span></p>
          <div className="h-2 rounded-full bg-mint">
            <div className="h-2 rounded-full bg-leaf" style={{ width: `${(r.count / max) * 100}%` }} />
          </div>
        </div>
      ))}
    </section>
  );
}

export default function Overview() {
  const loader = useCallback(() => getStats(), []);
  const { items: stats, error } = useList(loader);
  if (!stats) return <p>{error || 'Loading…'}</p>;

  return (
    <>
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {Object.entries(labels).map(([key, label]) => (
          <div key={key} className="rounded-xl bg-white p-4">
            <dt className="text-sm">{label}</dt>
            <dd className="text-3xl font-bold text-leaf">{stats.totals[key]}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <Bars title="Donations by status" rows={stats.byStatus} />
        <Bars title="Donations by category" rows={stats.byCategory} />
        <Bars title="Completed per month" rows={stats.monthly} />
      </div>
    </>
  );
}