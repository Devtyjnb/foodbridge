import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Bell, CheckCircle2, HandHeart, PackageCheck, X, XCircle } from 'lucide-react';
import { api } from '../../api/client.js';
import { useAuth } from '../../hooks/useAuth.js';

function iconFor(message) {
  if (/rejected|removed|cancelled/.test(message)) return [XCircle, 'bg-red-100 text-red-700'];
  if (/collected/.test(message)) return [PackageCheck, 'bg-blue-100 text-blue-700'];
  if (/handed over|verified/.test(message)) return [CheckCircle2, 'bg-green-100 text-green-700'];
  return [HandHeart, 'bg-amber-100 text-amber-700'];
}

export default function NotificationBell() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [data, setData] = useState({ notifications: [], unread: 0 });
  const [open, setOpen] = useState(false);

  const load = useCallback(
    () => api.get('/notifications').then((r) => setData(r.data)).catch(() => {}),
    []
  );

  useEffect(() => {
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, [load]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  function show() {
    setOpen(true);
    // Clears the number but keeps new messages highlighted while you read
    if (data.unread) {
      api.patch('/notifications/read-all').then(() => setData((d) => ({ ...d, unread: 0 }))).catch(() => {});
    }
  }

  return (
    <>
      <button onClick={show} aria-label={`Notifications, ${data.unread} unread`} className="relative rounded-full p-2 hover:bg-mint">
        <Bell className={data.unread ? 'animate-ring' : ''} />
        {data.unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 rounded-full bg-urgent px-1.5 text-xs font-bold text-white">{data.unread}</span>
        )}
      </button>

      {open && (
        <div className="fixed inset-0 z-50">
          <button aria-label="Close notifications" onClick={() => setOpen(false)} className="absolute inset-0 bg-black/30" />
          <aside className="animate-slide-in absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white shadow-2xl">
            <header className="flex items-center justify-between bg-forest px-5 py-4 text-white">
              <h2 className="text-xl font-semibold">Notifications</h2>
              <button onClick={() => setOpen(false)} aria-label="Close"><X /></button>
            </header>

            <ul className="flex-1 space-y-2 overflow-y-auto p-3">
              {!data.notifications.length && <li className="p-6 text-center text-slate-500">You’re all caught up.</li>}
              {data.notifications.map((n, index) => {
                const [Icon, color] = iconFor(n.message);
                const path = `/donor/donations/${n.donation}`;
                return (
                  <li
                    key={n._id}
                    style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }}
                    className={`animate-rise flex gap-3 rounded-xl border p-3 ${n.isRead ? 'border-slate-100' : 'border-leaf bg-mint'}`}
                  >
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${color}`}>
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-medium">{n.message}</p>
                      <p className="mt-1 text-xs text-slate-500">{new Date(n.createdAt).toLocaleString()}</p>
                      {user.role === 'donor' && n.donation && (
                        pathname === path ? (
                          <p className="mt-1 text-xs font-semibold text-slate-500">You’re viewing this</p>
                        ) : (
                          <Link to={path} onClick={() => setOpen(false)} className="mt-1 inline-block text-sm font-semibold text-leaf underline">
                            View donation
                          </Link>
                        )
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </aside>
        </div>
      )}
    </>
  );
}