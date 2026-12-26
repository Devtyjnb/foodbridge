import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import StatusBadge from '../../components/donation/StatusBadge.jsx';
import { listDonations } from '../../api/donations.js';
import { getErrorMessage } from '../../api/client.js';

const active = ['available', 'claimed', 'pickup_confirmed'];

export default function DonationListPage({ history = false }) {
  const [donations, setDonations] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    listDonations().then(setDonations).catch((e) => setError(getErrorMessage(e)));
  }, []);

  if (error) return <p role="alert">{error}</p>;
  if (!donations) return <p>Loading…</p>;

  const shown = donations.filter((d) => active.includes(d.status) !== history);

  return (
    <>
      <h1 className="text-3xl font-bold">{history ? 'Donation history' : 'Active donations'}</h1>
      {!history && (
        <p className="mt-2">
          {shown.length} active, {donations.filter((d) => d.status === 'completed').length} completed
        </p>
      )}
      {!shown.length && (
        <p className="mt-6">
          Nothing here yet. <Link to="/donor/new" className="underline">Donate food</Link>
        </p>
      )}
      <ul className="mt-6 space-y-3">
        {shown.map((d) => (
          <li key={d._id}>
            <Link to={`/donor/donations/${d._id}`} className="flex items-center gap-4 rounded-xl bg-white p-4">
              {d.images[0] && <img src={d.images[0].url} alt="" className="h-16 w-16 rounded-lg object-cover" />}
              <div className="flex-1">
                <h2 className="font-semibold">{d.foodName}</h2>
                <p className="text-sm">Pick up by {new Date(d.pickupDeadline).toLocaleString()}</p>
              </div>
              <StatusBadge status={d.status} />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}