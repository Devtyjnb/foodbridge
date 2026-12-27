import { Outlet } from 'react-router';
import Logo from '../components/ui/Logo.jsx';
import { useAuth } from '../hooks/useAuth.js';

export default function TopbarLayout() {
  const { logout } = useAuth();

  return (
    <div className="min-h-screen bg-mint">
      <header className="flex items-center justify-between bg-white px-5 py-3">
        <Logo />
        <button onClick={logout} className="font-semibold underline">Log out</button>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-10"><Outlet /></main>
    </div>
  );
}