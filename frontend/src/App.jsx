import { Routes, Route } from 'react-router';
import PublicLayout from './layouts/PublicLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import ComingSoonPage from './pages/ComingSoonPage.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import GuestRoute from './routes/GuestRoute.jsx';

const dashboards = [
  ['donor', 'Donor dashboard'],
  ['ngo', 'NGO dashboard'],
  ['admin', 'Admin dashboard'],
];

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>
        <Route path="*" element={<ComingSoonPage title="Page not found" />} />
      </Route>

      {dashboards.map(([role, title]) => (
        <Route key={role} element={<ProtectedRoute role={role} />}>
          <Route path={`/${role}`} element={<DashboardPage title={title} />} />
        </Route>
      ))}
    </Routes>
  );
}