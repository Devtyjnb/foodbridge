import Logo from '../components/ui/Logo.jsx';
import { useAuth } from '../hooks/useAuth.js';

export default function DashboardPage({ title }) {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-mint">
      <header className="flex items-center justify-between bg-white px-5 py-3">
        <Logo />
        <button onClick={logout} className="font-semibold underline">Log out</button>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-12">
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="mt-3">Welcome, {user.name}.</p>
        {user.role === 'ngo' && <p className="mt-2">Verification: {user.verificationStatus}</p>}
      </main>
    </div>
  );
}