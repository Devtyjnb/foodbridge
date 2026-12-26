const labels = {
  donations: 'Donations completed',
  foodKg: 'Kilograms of food rescued',
  ngos: 'Verified NGOs',
};

export default function Stats({ stats }) {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16">
      <h2 className="text-3xl font-bold">Our impact</h2>
      <dl className="mt-6 grid gap-6 sm:grid-cols-3">
        {Object.entries(labels).map(([key, label]) => (
          <div key={key} className="flex flex-col-reverse">
            <dt>{label}</dt>
            <dd className="font-display text-5xl font-bold text-leaf">{stats?.[key] ?? '—'}</dd>
          </div>
        ))}
      </dl>
      {!stats && <p className="mt-4 text-sm">Live figures will appear here after launch.</p>}
    </section>
  );
}