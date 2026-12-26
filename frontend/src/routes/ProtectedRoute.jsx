import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';
import { dashboardPath } from '../utils/dashboardPath.js';

export default function ProtectedRoute({ role }) {
  const { user, loading } = useAuth();

  if (loading) return <p className="p-10">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={dashboardPath(user)} replace />;

  return <Outlet />;
}