import { useCallback, useState } from 'react';
import { Circle, CircleMarker, Popup } from 'react-leaflet';
import BaseMap from '../../components/map/BaseMap.jsx';
import DonationInfo from '../../components/donation/DonationInfo.jsx';
import { useList } from '../../hooks/useList.js';
import { getPosition } from '../../utils/getPosition.js';
import { listAvailable, claimDonation } from '../../api/claims.js';

const input = 'rounded-lg border bg-white px-3 py-2';

export default function FindFood() {
  const [filters, setFilters] = useState({ category: '', hours: '', minKg: '', radius: '' });
  const [point, setPoint] = useState(null);
  const [notice, setNotice] = useState('');
  const loader = useCallback(() => listAvailable({ ...filters, ...point }), [filters, point]);
  const { items, error, run } = useList(loader);
  const change = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const locate = () =>
    getPosition()
      .then(setPoint)
      .catch(() => setNotice('Couldn’t get your location. Click the map instead.'));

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
        <select name="radius" aria-label="Distance" onChange={change} disabled={!point} className={input}>
          <option value="">Any distance</option>
          <option value="5">Within 5 km</option>
          <option value="10">Within 10 km</option>
          <option value="25">Within 25 km</option>
        </select>
        <input name="minKg" type="number" min="0" placeholder="Minimum kg" aria-label="Minimum kg" onChange={change} className={input} />
      </div>

      <p className="my-3">
        <button onClick={locate} className="font-semibold underline">Use my location</button>
        {' '}or click the map to search from a spot.
      </p>
      {notice && <p role="alert">{notice}</p>}
      <BaseMap point={point} onPick={setPoint}>
        {point && <CircleMarker center={point} radius={8} pathOptions={{ color: '#a34a0b' }} />}
        {items?.filter((d) => d.approxLocation).map((d) => (
          <Circle
            key={d._id}
            center={[d.approxLocation.coordinates[1], d.approxLocation.coordinates[0]]}
            radius={800}
            bubblingMouseEvents={false}
          >
            <Popup>{d.foodName}: approximate area</Popup>
          </Circle>
        ))}
      </BaseMap>

      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
      {!items && <p className="mt-4">Loading…</p>}
      {items?.length === 0 && <p className="mt-4">No food matches right now.</p>}
      <ul className="mt-4 space-y-3">
        {items?.map((d) => (
          <li key={d._id} className="rounded-xl bg-white p-5">
            <DonationInfo d={d} />
            <button
              onClick={() => window.confirm('Claim this food?') && run(() => claimDonation(d._id))}
              className="mt-3 rounded-lg bg-forest px-4 py-2 font-semibold text-white"
            >
              Claim
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}