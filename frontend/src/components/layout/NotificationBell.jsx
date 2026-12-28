import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Bell } from 'lucide-react';
import { api } from '../../api/client.js';
import { useAuth } from '../../hooks/useAuth.js';

export default function NotificationBell() {
  const { user } = useAuth();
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

  function toggle() {
    setOpen(!open);
    if (!open && data.unread) api.patch('/notifications/read-all').then(load).catch(() => {});
  }

  return (
    <div>
      <button onClick={toggle} aria-expanded={open} aria-label={`Notifications, ${data.unread} unread`} className="relative p-2">
        <Bell />
        {data.unread > 0 && (
          <span className="absolute right-0 top-0 rounded-full bg-urgent px-1.5 text-xs text-white">{data.unread}</span>
        )}
      </button>
      {open && (
        <ul className="fixed inset-x-3 top-16 z-40 mx-auto max-h-96 max-w-sm divide-y overflow-y-auto rounded-xl border bg-white shadow-lg">
          {!data.notifications.length && <li className="p-4">No notifications yet.</li>}
          {data.notifications.map((n) => (
            <li key={n._id} className="p-4">
              <p>{n.message}</p>
              <p className="text-xs">{new Date(n.createdAt).toLocaleString()}</p>
              {user.role === 'donor' && n.donation && (
                <Link to={`/donor/donations/${n.donation}`} onClick={() => setOpen(false)} className="text-sm underline">
                  View donation
                </Link>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}