import { Link } from 'react-router';
import { HeartHandshake } from 'lucide-react';

export default function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold text-forest">
      <HeartHandshake aria-hidden="true" /> FoodBridge
    </Link>
  );
}