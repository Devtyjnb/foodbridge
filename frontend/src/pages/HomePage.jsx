import { useEffect, useState } from 'react';
import { getHealth } from '../api/health.js';

export default function HomePage() {
  const [message, setMessage] = useState('Checking the connection…');

  useEffect(() => {
    getHealth()
      .then((data) =>
        setMessage(`Server ${data.server}, database ${data.database}`)
      )
      .catch(() =>
        setMessage('Cannot reach the backend. Check its terminal for errors.')
      );
  }, []);

  return (
    <main className="min-h-screen bg-white px-6 py-16 text-slate-900">
      <div className="mx-auto max-w-xl">
        <h1 className="text-4xl font-bold text-green-800">FoodBridge</h1>
        <p className="mt-3 text-lg">Surplus food, collected before it expires.</p>
        <p role="status" className="mt-8 border-l-4 border-green-700 pl-4">
          {message}
        </p>
      </div>
    </main>
  );
}