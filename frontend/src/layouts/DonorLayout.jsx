import { NavLink, Outlet } from 'react-router';
import Logo from '../components/ui/Logo.jsx';
import { useAuth } from '../hooks/useAuth.js';
import NotificationBell from '../components/layout/NotificationBell.jsx';

const links = [['/donor', 'Dashboard'], ['/donor/new', 'Donate food'], ['/donor/history', 'History'], ['/donor/profile', 'Profile']];

export default function DonorLayout() {
  const { logout } = useAuth();

  return (
    <div className="min-h-screen bg-mint md:flex">
      <aside className="bg-white p-5 md:w-60">
                <div className="flex items-center justify-between">
          <Logo />
          <NotificationBell />
        </div>
        <nav className="mt-5 flex flex-wrap gap-2 md:flex-col">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end className={({ isActive }) => `rounded-lg px-3 py-2 ${isActive ? 'bg-forest text-white' : ''}`}>
              {label}
            </NavLink>
          ))}
          <button onClick={logout} className="px-3 py-2 text-left underline">Log out</button>
        </nav>
      </aside>
      <main className="mx-auto w-full max-w-3xl p-5 md:p-10"><Outlet /></main>
    </div>
  );
}