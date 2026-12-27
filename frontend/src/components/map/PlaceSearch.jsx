import { useEffect, useRef, useState } from 'react';

const key = import.meta.env.VITE_OLA_MAPS_KEY;

export default function PlaceSearch({ near, onSelect }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [message, setMessage] = useState('');
  const timer = useRef();
  const request = useRef();

  const stop = () => {
    clearTimeout(timer.current);
    request.current?.abort();
  };

  useEffect(() => stop, []);

  async function search(text) {
    request.current = new AbortController();
    const params = new URLSearchParams({ input: text, api_key: key });
    if (near) params.set('location', `${near.lat},${near.lng}`);
    try {
      const response = await fetch(`https://api.olamaps.io/places/v1/autocomplete?${params}`, {
        signal: request.current.signal,
      });
      if (!response.ok) throw new Error('Search failed');
      const data = await response.json();
      const places = (data.predictions ?? []).filter((p) => p.geometry?.location);
      setResults(places);
      setMessage(places.length ? '' : 'No match. Try the area name, then move the map.');
    } catch (error) {
      if (error.name !== 'AbortError') setMessage('Search isn’t available. Move the map instead.');
    }
  }

  function handleChange(event) {
    const text = event.target.value;
    setQuery(text);
    setResults([]);
    setMessage('');
    stop();

    const coords = text.match(/^\s*(-?\d+(\.\d+)?)\s*,\s*(-?\d+(\.\d+)?)\s*$/);
    if (coords) onSelect({ lat: Number(coords[1]), lng: Number(coords[3]) });
    else if (text.trim().length >= 3) timer.current = setTimeout(() => search(text), 500);
  }

  function choose(place) {
    stop();
    onSelect(place.geometry.location);
    setQuery(place.description);
    setResults([]);
  }

  return (
    <div className="rounded-xl bg-white p-2 shadow-lg">
      <input
        value={query}
        onChange={handleChange}
        onKeyDown={(e) => {
          if (e.key !== 'Enter') return;
          e.preventDefault();
          if (results.length) choose(results[0]);
        }}
        placeholder="Search area, school or landmark"
        aria-label="Search for a place"
        autoComplete="off"
        className="w-full rounded-lg px-3 py-2"
      />
      {results.length > 0 && (
        <ul className="max-h-48 divide-y overflow-y-auto border-t">
          {results.map((place) => (
            <li key={place.place_id}>
              <button type="button" onClick={() => choose(place)} className="w-full px-3 py-2 text-left hover:bg-mint">
                {place.description}
              </button>
            </li>
          ))}
        </ul>
      )}
      {message && <p role="alert" className="px-3 py-1 text-sm">{message}</p>}
    </div>
  );
}