import { Outlet } from 'react-router';
import Logo from '../components/ui/Logo.jsx';
import { useAuth } from '../hooks/useAuth.js';
import NotificationBell from '../components/layout/NotificationBell.jsx';

export default function TopbarLayout() {
  const { logout } = useAuth();

  return (
    <div className="min-h-screen bg-mint">
      <header className="flex items-center justify-between bg-white px-5 py-3">
        <Logo />
               <div className="flex items-center gap-3">
          <NotificationBell />
          <button onClick={logout} className="font-semibold underline">Log out</button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-10"><Outlet /></main>
    </div>
  );
}