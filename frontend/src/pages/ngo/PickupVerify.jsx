import { useState } from 'react';
import { Scanner } from '@yudiel/react-qr-scanner';

export default function PickupVerify({ onVerify }) {
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState('');

  return (
    <div className="space-y-2">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onVerify(new FormData(e.currentTarget).get('code'));
        }}
        className="flex flex-wrap gap-2"
      >
        <input name="code" required minLength={8} maxLength={8} placeholder="Pickup code" aria-label="Pickup code" className="rounded-lg border px-3 py-2 font-mono uppercase" />
        <button className="rounded-lg bg-forest px-4 py-2 font-semibold text-white">Confirm pickup</button>
        <button type="button" onClick={() => { setError(''); setScanning(!scanning); }} className="underline">
          {scanning ? 'Close camera' : 'Scan QR'}
        </button>
      </form>
      {scanning && (
        <div className="max-w-xs">
          <Scanner
            onScan={(codes) => {
              setScanning(false);
              onVerify(codes[0].rawValue);
            }}
            onError={() => setError('Camera not available. Type the code instead.')}
          />
        </div>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}