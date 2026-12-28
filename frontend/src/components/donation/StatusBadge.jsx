const colors = {
  available: 'bg-mint text-forest',
  claimed: 'bg-amber-100 text-amber-800',
  pickup_confirmed: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-600 text-white',
  cancelled: 'bg-red-600 text-white',
  expired: 'bg-slate-200 text-slate-700',
};

export default function StatusBadge({ status }) {
  return (
    <span className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-sm font-semibold capitalize ${colors[status]}`}>
      {status.replace('_', ' ')}
    </span>
  );
}