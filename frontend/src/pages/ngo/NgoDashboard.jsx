import { useState } from 'react';
import FindFood from './FindFood.jsx';
import DonationInfo from '../../components/donation/DonationInfo.jsx';
import { useList } from '../../hooks/useList.js';
import { listClaims, updateClaim } from '../../api/claims.js';
import PickupVerify from './PickupVerify.jsx';

const button = 'rounded-lg bg-forest px-4 py-2 font-semibold text-white';

function MyPickups() {
  const { items, error, run } = useList(listClaims);
  const done = items?.filter((c) => c.status === 'completed') ?? [];
  const kg = done.reduce((sum, c) => sum + c.donation.estimatedKg, 0);

  function cancel(id) {
    const reason = window.prompt('Why are you cancelling?');
       if (reason !== null) run(() => updateClaim(id, 'cancel', { reason }));
  }

  return (
    <>
      <p className="font-semibold">{done.length} handovers completed, about {Number(kg.toFixed(1))} kg of food</p>
      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
      {!items && <p className="mt-4">Loading…</p>}
      {items?.length === 0 && <p className="mt-4">You haven’t claimed any food yet.</p>}
      <ul className="mt-4 space-y-3">
        {items?.map(({ _id, status, donation: d }) => (
          <li key={_id} className="rounded-xl bg-white p-5">
            <p className="capitalize">{status === 'active' ? d.status.replace('_', ' ') : status}</p>
            <DonationInfo d={d} />
            {d.pickupAddress && <p>Address: {d.pickupAddress}</p>}
            {d.location && (
              <a
                href={`https://www.openstreetmap.org/?mlat=${d.location.coordinates[1]}&mlon=${d.location.coordinates[0]}#map=17/${d.location.coordinates[1]}/${d.location.coordinates[0]}`}
                target="_blank"
                rel="noreferrer"
                className="underline"
              >
                Open pickup spot on map
              </a>
            )}
            {d.donor && <p>Contact: {d.donor.name}, {d.donor.phone}</p>}
                     {status === 'active' && d.status === 'claimed' && (
              <div className="mt-3 space-y-3">
                <PickupVerify onVerify={(code) => run(() => updateClaim(_id, 'pickup', { code }))} />
                <button onClick={() => cancel(_id)} className="font-semibold text-red-700 underline">Cancel claim</button>
              </div>
            )}
            {status === 'active' && d.status === 'pickup_confirmed' && (
              <button onClick={() => run(() => updateClaim(_id, 'complete'))} className={`mt-3 ${button}`}>
                Confirm handover
              </button>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

export default function NgoDashboard() {
  const [tab, setTab] = useState('find');

  return (
    <>
      <div className="mb-5 flex gap-2">
        {[['find', 'Find food'], ['mine', 'My pickups']].map(([value, label]) => (
          <button key={value} onClick={() => setTab(value)} className={tab === value ? button : 'px-4 py-2'}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'find' ? <FindFood /> : <MyPickups />}
    </>
  );
}