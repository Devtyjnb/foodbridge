import { useCallback, useEffect, useState } from 'react';
import { listAvailable, listClaims, claimDonation, updateClaim } from '../../api/claims.js';
import { getErrorMessage } from '../../api/client.js';

const button = 'rounded-lg bg-forest px-4 py-2 font-semibold text-white';
const input = 'rounded-lg border bg-white px-3 py-2';

function Info({ d }) {
  return (
    <>
      {d.images[0] && <img src={d.images[0].url} alt={d.foodName} className="mb-3 h-40 rounded-lg object-cover" />}
      <h2 className="text-xl font-semibold">{d.foodName}</h2>
      <p>{d.description}</p>
      <p>{d.quantity} {d.unit}, about {d.estimatedKg} kg. {d.category}, {d.dietary}.</p>
      <p>Allergens: {d.allergens}. Storage: {d.storage}.</p>
      <p>Prepared {new Date(d.preparedAt).toLocaleString()}</p>
      <p className="font-semibold text-urgent">Pick up by {new Date(d.pickupDeadline).toLocaleString()}</p>
    </>
  );
}

function useList(loader) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(
    () => loader().then(setItems).catch((e) => setError(getErrorMessage(e))),
    [loader]
  );

  useEffect(() => {
    load();
  }, [load]);

  async function run(action) {
    setError('');
    try {
      await action();
    } catch (e) {
      setError(getErrorMessage(e));
    }
    await load();
  }
  return { items, error, run };
}

function FindFood() {
  const [filters, setFilters] = useState({ category: '', hours: '', minKg: '' });
  const loader = useCallback(() => listAvailable(filters), [filters]);
  const { items, error, run } = useList(loader);
  const change = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <select name="category" aria-label="Category" onChange={change} className={input}>
          <option value="">All categories</option>
          {['cooked', 'bakery', 'produce', 'dairy', 'packaged', 'other'].map((c) => <option key={c}>{c}</option>)}
        </select>
        <select name="hours" aria-label="Urgency" onChange={change} className={input}>
          <option value="">Any deadline</option>
          <option value="3">Within 3 hours</option>
          <option value="12">Within 12 hours</option>
          <option value="24">Within 24 hours</option>
        </select>
        <input name="minKg" type="number" min="0" placeholder="Minimum kg" aria-label="Minimum kg" onChange={change} className={input} />
      </div>
      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
      {!items && <p className="mt-4">Loading…</p>}
      {items?.length === 0 && <p className="mt-4">No food matches right now.</p>}
      <ul className="mt-4 space-y-3">
        {items?.map((d) => (
          <li key={d._id} className="rounded-xl bg-white p-5">
            <Info d={d} />
            <button
              onClick={() => window.confirm('Claim this food?') && run(() => claimDonation(d._id))}
              className={`mt-3 ${button}`}
            >
              Claim
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

function MyPickups() {
  const { items, error, run } = useList(listClaims);
  const done = items?.filter((c) => c.status === 'completed') ?? [];
  const kg = done.reduce((sum, c) => sum + c.donation.estimatedKg, 0);

  function cancel(id) {
    const reason = window.prompt('Why are you cancelling?');
    if (reason !== null) run(() => updateClaim(id, 'cancel', reason));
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
            <Info d={d} />
            {d.pickupAddress && <p>Address: {d.pickupAddress}</p>}
            {d.donor && <p>Contact: {d.donor.name}, {d.donor.phone}</p>}
            {status === 'active' && d.status === 'claimed' && (
              <div className="mt-3 flex gap-3">
                <button onClick={() => run(() => updateClaim(_id, 'pickup'))} className={button}>Confirm pickup</button>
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