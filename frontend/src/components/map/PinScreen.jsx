import { useEffect, useState } from 'react';
import { useMapEvents } from 'react-leaflet';
import { MapPin } from 'lucide-react';
import BaseMap from './BaseMap.jsx';
import PlaceSearch from './PlaceSearch.jsx';
import { getPosition } from '../../utils/getPosition.js';

function CenterTracker({ onMove }) {
  const map = useMapEvents({
    moveend: () => onMove({ center: map.getCenter().wrap(), zoom: map.getZoom() }),
  });

  useEffect(() => {
    onMove({ center: map.getCenter().wrap(), zoom: map.getZoom() });
  }, [map, onMove]);

  return null;
}

export default function PinScreen({ initial, onConfirm, onCancel }) {
  const [target, setTarget] = useState(initial);
  const [view, setView] = useState(null);
  const [error, setError] = useState('');
  const closeEnough = view && view.zoom >= 15;

  const locate = () =>
    getPosition()
      .then(setTarget)
      .catch(() => setError('Couldn’t get your location. Search instead.'));

  return (
    <div className="fixed inset-0 z-50 bg-white">
      <BaseMap point={target} onPick={setTarget} zoom={17} className="h-full">
        <CenterTracker onMove={setView} />
      </BaseMap>

      <MapPin
        size={48}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-full fill-forest text-white drop-shadow-lg"
      />

      <div className="absolute left-14 right-3 top-3 z-20 max-w-lg">
        <PlaceSearch near={view?.center} onSelect={setTarget} />
      </div>

      <div className="absolute inset-x-3 bottom-8 z-10 mx-auto max-w-lg rounded-xl bg-white p-3 shadow-lg">
        <p className="text-sm">{error || (closeEnough ? 'Move the map until the pin is on your gate.' : 'Zoom in closer to set the spot.')}</p>
        <button type="button" onClick={locate} className="mt-1 underline">Use my current location</button>
        <div className="mt-2 flex gap-2">
          <button type="button" onClick={onCancel} className="rounded-lg border border-forest px-4 py-3 font-semibold text-forest">
            Cancel
          </button>
          <button
            type="button"
            disabled={!closeEnough}
            onClick={() => onConfirm(view.center)}
            className="flex-1 rounded-lg bg-forest py-3 font-semibold text-white disabled:opacity-50"
          >
            Confirm this spot
          </button>
        </div>
      </div>
    </div>
  );
}