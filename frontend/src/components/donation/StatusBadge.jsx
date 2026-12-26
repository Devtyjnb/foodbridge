export default function StatusBadge({ status }) {
  return (
    <span className="rounded-full bg-mint px-3 py-1 text-sm font-semibold capitalize text-forest">
      {status.replace('_', ' ')}
    </span>
  );
}