import { useCallback, useEffect, useState } from 'react';
import { Circle, CircleMarker, Popup, useMap } from 'react-leaflet';
import BaseMap from '../../components/map/BaseMap.jsx';
import DonationInfo from '../../components/donation/DonationInfo.jsx';
import { useList } from '../../hooks/useList.js';
import { getPosition } from '../../utils/getPosition.js';
import { listAvailable, claimDonation } from '../../api/claims.js';
import ReportButton from '../../components/donation/ReportButton.jsx';

const input = 'rounded-lg border border-forest/20 bg-white px-3 py-2 text-sm';
const toLatLng = (d) => [d.approxLocation.coordinates[1], d.approxLocation.coordinates[0]];

// Zooms the map to the listed food
function FitToFood({ items, active }) {
  const map = useMap();

  useEffect(() => {
    if (active && items.length) {
      map.fitBounds(items.map(toLatLng), { padding: [40, 40], maxZoom: 13, animate: false });
    }
  }, [map, items, active]);

  return null;
}

export default function FindFood() {
  const [filters, setFilters] = useState({ category: '', hours: '', minKg: '', radius: '' });
  const [point, setPoint] = useState(null);
  const [notice, setNotice] = useState('');
  const loader = useCallback(() => listAvailable({ ...filters, ...point }), [filters, point]);
  const { items, error, run } = useList(loader);
  const change = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });
  const mapped = items?.filter((d) => d.approxLocation);

  const locate = () =>
    getPosition()
      .then(setPoint)
      .catch(() => setNotice('Couldn’t get your location. Click the map instead.'));

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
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
        <input name="minKg" type="number" min="0" placeholder="Minimum kg" aria-label="Minimum kg" onChange={change} className={`w-32 ${input}`} />
        <button onClick={locate} className="text-sm font-semibold underline">Use my location</button>
      </div>
      {notice && <p role="alert" className="mt-2">{notice}</p>}
      {error && <p role="alert" className="mt-2 text-red-700">{error}</p>}

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[1fr_24rem]">
        <div className="order-2 space-y-4 lg:order-1">
          {!items && <p>Loading…</p>}
          {items?.length === 0 && <p className="rounded-xl bg-white p-6">No food matches right now.</p>}
          {items?.map((d) => (
                     <DonationInfo key={d._id} d={d} status="available">
              <button
                onClick={() => window.confirm('Claim this food?') && run(() => claimDonation(d._id))}
                className="mt-3 rounded-lg bg-forest px-5 py-2 text-sm font-semibold text-white"
              >
                Claim
              </button>
              <ReportButton donationId={d._id} about="donation" />
            </DonationInfo>
          ))}
        </div>

        <div className="order-1 lg:sticky lg:top-4 lg:order-2">
          <BaseMap point={point} onPick={setPoint} className="h-64 lg:h-[30rem]">
            <FitToFood items={mapped ?? []} active={!point} />
            {point && <CircleMarker center={point} radius={8} pathOptions={{ color: '#a34a0b' }} />}
            {mapped?.map((d) => (
              <Circle key={d._id} center={toLatLng(d)} radius={800} bubblingMouseEvents={false}>
                <Popup>{d.foodName}: approximate area</Popup>
              </Circle>
            ))}
          </BaseMap>
          <p className="mt-2 text-sm">Click the map to search from that spot.</p>
        </div>
      </div>
    </>
  );
}