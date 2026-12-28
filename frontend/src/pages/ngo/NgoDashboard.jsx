import { useState } from 'react';
import FindFood from './FindFood.jsx';
import PickupVerify from './PickupVerify.jsx';
import DonationInfo from '../../components/donation/DonationInfo.jsx';
import { useList } from '../../hooks/useList.js';
import { listClaims, updateClaim } from '../../api/claims.js';

const button = 'rounded-lg bg-forest px-4 py-2 text-sm font-semibold text-white';

function MyPickups() {
  const { items, error, run } = useList(listClaims);
  const done = items?.filter((c) => c.status === 'completed') ?? [];
  const kg = done.reduce((sum, c) => sum + c.donation.estimatedKg, 0);

  function cancel(id) {
    const reason = window.prompt('Why are you cancelling?');
    if (reason !== null) run(() => updateClaim(id, 'cancel', { reason }));
  }

  return (
    <div className="mx-auto max-w-3xl">
      <p className="rounded-xl bg-white p-4 font-semibold">
        {done.length} handovers completed · {Number(kg.toFixed(1))} kg of food
      </p>
      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
      {!items && <p className="mt-4">Loading…</p>}
      {items?.length === 0 && <p className="mt-4">You haven’t claimed any food yet.</p>}
      <div className="mt-4 space-y-4">
        {items?.map(({ _id, status, donation: d }) => (
          <DonationInfo key={_id} d={d} status={status === 'active' ? d.status : status}>
            {d.pickupAddress && (
              <div className="mt-3 border-t pt-3 text-sm">
                <p>{d.pickupAddress}</p>
                {d.donor && <p>{d.donor.name} · {d.donor.phone}</p>}
                {d.location && (
                  <a
                    href={`https://www.google.com/maps?q=${d.location.coordinates[1]},${d.location.coordinates[0]}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold underline"
                  >
                    Open in Google Maps
                  </a>
                )}
              </div>
            )}
            {status === 'active' && d.status === 'claimed' && (
              <div className="mt-3 space-y-2">
                <PickupVerify onVerify={(code) => run(() => updateClaim(_id, 'pickup', { code }))} />
                <button onClick={() => cancel(_id)} className="text-sm font-semibold text-red-700 underline">Cancel claim</button>
              </div>
            )}
            {status === 'active' && d.status === 'pickup_confirmed' && (
              <button onClick={() => run(() => updateClaim(_id, 'complete'))} className={`mt-3 ${button}`}>
                Confirm handover
              </button>
            )}
          </DonationInfo>
        ))}
      </div>
    </div>
  );
}

export default function NgoDashboard() {
  const [tab, setTab] = useState('find');

  return (
    <>
      <div className="mb-5 flex gap-2">
        {[['find', 'Find food'], ['mine', 'My pickups']].map(([value, label]) => (
          <button key={value} onClick={() => setTab(value)} className={tab === value ? button : 'px-4 py-2 text-sm'}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'find' ? <FindFood /> : <MyPickups />}
    </>
  );
}