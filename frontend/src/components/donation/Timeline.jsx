export default function Timeline({ donation }) {
  const { claim } = donation;
  const steps = [
    ['Posted', donation.createdAt],
    [claim?.ngoName ? `Claimed by ${claim.ngoName}` : 'Claimed', claim?.claimedAt],
    ['Picked up', claim?.pickedUpAt],
    ['Handed over', claim?.completedAt],
  ];

  return (
    <ol className="mt-6">
      {steps.map(([title, time]) => (
        <li
          key={title}
          className={`relative border-l-4 pb-5 pl-5 last:pb-0 ${time ? 'border-leaf' : 'border-slate-200'}`}
        >
          <span
            aria-hidden="true"
            className={`absolute -left-2.5 top-1 h-4 w-4 rounded-full ${time ? 'bg-leaf' : 'bg-slate-300'}`}
          />
          <p className={`font-semibold ${time ? 'text-forest' : 'text-slate-500'}`}>{title}</p>
          <p className="text-sm">{time ? new Date(time).toLocaleString() : 'Waiting'}</p>
        </li>
      ))}
    </ol>
  );
}