import Button from '../ui/Button.jsx';

const groups = [
  ['For donors', 'Restaurants, hotels, bakeries and homes can list food quickly, follow its status and keep a donation history.', 'Start donating'],
  ['For NGOs', 'Discover urgent donations nearby, reserve them so no one else does, and track the meals you collect.', 'Join as an NGO'],
];

export default function Benefits() {
  return (
    <section className="mx-auto grid max-w-6xl gap-6 px-5 pb-16 md:grid-cols-2">
      {groups.map(([title, text, action]) => (
        <div key={title} className="flex flex-col items-start rounded-2xl border border-forest/20 p-8">
          <h2 className="text-2xl font-bold">{title}</h2>
          <p className="mt-3 mb-6">{text}</p>
          <div className="mt-auto">
                        <Button to={action === 'Join as an NGO' ? '/register?role=ngo' : '/register'} variant="secondary">{action}</Button>
          </div>
        </div>
      ))}
    </section>
  );
}