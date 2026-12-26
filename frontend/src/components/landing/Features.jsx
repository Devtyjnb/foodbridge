import { Bell, Camera, MapPin, QrCode, ShieldCheck, Clock } from 'lucide-react';

const features = [
  [MapPin, 'Nearby discovery', 'Find donations on a map and filter by distance.'],
  [Clock, 'Deadline aware', 'Expired food can’t be claimed.'],
  [ShieldCheck, 'Verified NGOs', 'Organisations are checked before they can claim.'],
  [QrCode, 'QR pickup', 'Confirm that food reached the right collector.'],
  [Camera, 'Food photos', 'See what’s on offer before travelling.'],
  [Bell, 'Updates', 'Know when a donation is claimed or collected.'],
];

export default function Features() {
  return (
    <section id="features" className="scroll-mt-20 bg-mint py-16">
      <div className="mx-auto max-w-6xl px-5">
        <h2 className="text-3xl font-bold">Features</h2>
        <ul className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(([Icon, title, text]) => (
            <li key={title} className="flex gap-4">
              <Icon className="shrink-0 text-leaf" aria-hidden="true" />
              <div>
                <h3 className="text-lg font-semibold">{title}</h3>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}