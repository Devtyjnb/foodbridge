import { useState } from 'react';
import { CircleMarker } from 'react-leaflet';
import BaseMap from './BaseMap.jsx';
import PinScreen from './PinScreen.jsx';

export default function LocationPicker({ initial }) {
  const [point, setPoint] = useState(initial);
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-2">
      <p className="font-semibold">Pickup location</p>
      <button type="button" onClick={() => setOpen(true)} className="rounded-lg bg-forest px-4 py-2 font-semibold text-white">
        {point ? 'Change location' : 'Set location on map'}
      </button>
      {point && !open && (
        <BaseMap point={point} onPick={() => setOpen(true)} zoom={17} className="h-48">
          <CircleMarker center={point} radius={9} />
        </BaseMap>
      )}
      {open && (
        <PinScreen
          initial={point}
          onCancel={() => setOpen(false)}
          onConfirm={(spot) => {
            setPoint(spot);
            setOpen(false);
          }}
        />
      )}
      <input type="hidden" name="lat" value={point?.lat ?? ''} />
      <input type="hidden" name="lng" value={point?.lng ?? ''} />
    </div>
  );
}