import { Link } from 'react-router';

const styles = {
  primary: 'bg-forest text-white hover:bg-leaf',
  secondary: 'border border-forest text-forest hover:bg-mint',
};

export default function Button({ to, variant = 'primary', children }) {
  return (
    <Link
      to={to}
      className={`inline-flex justify-center rounded-lg px-5 py-3 font-semibold transition-colors ${styles[variant]}`}
    >
      {children}
    </Link>
  );
}