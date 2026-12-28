import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import '@maplibre/maplibre-gl-leaflet';
import 'maplibre-gl/dist/maplibre-gl.css';
import 'leaflet/dist/leaflet.css';

const key = import.meta.env.VITE_OLA_MAPS_KEY;
const style = 'https://api.olamaps.io/tiles/vector/v1/styles/default-light-standard/style.json';

// Ola needs the key on every map request
const transformRequest = (url) => {
  if (!url.includes('olamaps.io')) return { url };
  return { url: `${url}${url.includes('?') ? '&' : '?'}api_key=${key}` };
};

function OlaLayer() {
  const map = useMap();

  useEffect(() => {
    const layer = L.maplibreGL({ style, transformRequest }).addTo(map);
    map.attributionControl.addAttribution('© Ola Maps');
    return () => {
      map.removeLayer(layer);
      map.attributionControl.removeAttribution('© Ola Maps');
    };
  }, [map]);

  return null;
}

function MapEvents({ point, zoom, onPick }) {
  const map = useMapEvents({ click: (e) => onPick(e.latlng.wrap()) });
  const opened = useRef(false);

  useEffect(() => {
    if (point) {
      const level = Math.max(map.getZoom(), zoom);
      if (opened.current) map.flyTo([point.lat, point.lng], level, { duration: 1.2 });
      else map.setView([point.lat, point.lng], level, { animate: false });
    }
    opened.current = true;
  }, [map, point, zoom]);

  return null;
}

function AutoResize() {
  const map = useMap();

  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);

  return null;
}

export default function BaseMap({ point, onPick, zoom = 13, className = 'h-80', children }) {
  return (
    <div className={`isolate ${className}`}>
      <MapContainer center={[22.9, 78.6]} zoom={4} minZoom={4} maxZoom={19} zoomSnap={0.5} zoomDelta={0.5} className="h-full w-full rounded-lg">
        {key ? (
          <OlaLayer />
        ) : (
          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
          />
        )}
        <MapEvents point={point} zoom={zoom} onPick={onPick} />
        <AutoResize />
        {children}
      </MapContainer>
    </div>
  );
}