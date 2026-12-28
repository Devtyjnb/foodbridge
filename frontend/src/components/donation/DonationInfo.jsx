import StatusBadge from './StatusBadge.jsx';

const accents = { completed: 'border-green-600', cancelled: 'border-red-600', expired: 'border-slate-300' };

export default function DonationInfo({ d, status, children }) {
  return (
    <article className={`overflow-hidden rounded-xl border-l-4 bg-white shadow-sm sm:flex ${accents[status] ?? 'border-leaf'}`}>
      {d.images[0] && (
        <div className="relative h-40 shrink-0 sm:h-auto sm:w-44">
          <img src={d.images[0].url} alt={d.foodName} className="absolute inset-0 h-full w-full object-cover" />
        </div>
      )}
      <div className="min-w-0 flex-1 p-4">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-semibold capitalize">{d.foodName}</h2>
          <StatusBadge status={status} />
        </div>
        <p className="text-sm text-slate-600">
          {d.quantity} {d.unit} · {d.estimatedKg} kg · {d.dietary}
          {d.distance !== undefined && ` · ${(d.distance / 1000).toFixed(1)} km away`}
        </p>
        <p className="mt-2 text-sm font-semibold text-urgent">Pick up by {new Date(d.pickupDeadline).toLocaleString()}</p>
        <p className="text-sm">Storage: {d.storage} · Allergens: {d.allergens}</p>
        {children}
      </div>
    </article>
  );
}