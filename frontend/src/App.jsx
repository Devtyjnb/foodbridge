import { Routes, Route } from 'react-router';
import PublicLayout from './layouts/PublicLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import ComingSoonPage from './pages/ComingSoonPage.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import GuestRoute from './routes/GuestRoute.jsx';
import DonorLayout from './layouts/DonorLayout.jsx';
import DonationListPage from './pages/donor/DonationListPage.jsx';
import DonationFormPage from './pages/donor/DonationFormPage.jsx';
import DonationDetailPage from './pages/donor/DonationDetailPage.jsx';
import ProfilePage from './pages/donor/ProfilePage.jsx';

const dashboards = [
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
            <Route element={<ProtectedRoute role="donor" />}>
        <Route path="/donor" element={<DonorLayout />}>
          <Route index element={<DonationListPage key="active" />} />
          <Route path="history" element={<DonationListPage key="history" history />} />
          <Route path="new" element={<DonationFormPage key="new" />} />
          <Route path="donations/:id" element={<DonationDetailPage />} />
          <Route path="donations/:id/edit" element={<DonationFormPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Route>

      {dashboards.map(([role, title]) => (
        <Route key={role} element={<ProtectedRoute role={role} />}>
          <Route path={`/${role}`} element={<DashboardPage title={title} />} />
        </Route>
      ))}
    </Routes>
  );
}