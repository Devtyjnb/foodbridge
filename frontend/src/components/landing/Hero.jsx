import { Clock, MapPin } from 'lucide-react';
import Button from '../ui/Button.jsx';

export default function Hero() {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 md:grid-cols-2 md:py-24">
      <div>
        <h1 className="text-4xl font-bold text-forest sm:text-6xl">
          Good food shouldn’t wait for the bin
        </h1>
        <p className="mt-5 max-w-lg text-lg">
          Post your surplus food, and a nearby NGO can claim and collect it
          before the pickup deadline.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button to="/register">Donate food</Button>
          <Button to="/register?role=ngo" variant="secondary">Register your NGO</Button>
        </div>
      </div>

      <div className="rounded-2xl bg-mint p-6 sm:p-10">
        <div className="rounded-xl bg-white p-6 shadow-lg">
          <p className="text-sm">Example listing</p>
          <h2 className="mt-1 text-2xl font-semibold">Vegetable biryani and raita</h2>
          <p className="mt-1">About 30 servings</p>
          <div className="mt-5 space-y-2 border-t border-dashed border-forest/30 pt-4">
            <p className="flex items-center gap-2 font-semibold text-urgent">
              <Clock size={18} aria-hidden="true" /> Collect within 3 hours
            </p>
            <p className="flex items-center gap-2">
              <MapPin size={18} aria-hidden="true" /> 2 km away
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}