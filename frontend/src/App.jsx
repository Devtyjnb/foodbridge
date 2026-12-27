import { Routes, Route } from 'react-router';
import PublicLayout from './layouts/PublicLayout.jsx';
import DonorLayout from './layouts/DonorLayout.jsx';
import TopbarLayout from './layouts/TopbarLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ComingSoonPage from './pages/ComingSoonPage.jsx';
import DonationListPage from './pages/donor/DonationListPage.jsx';
import DonationFormPage from './pages/donor/DonationFormPage.jsx';
import DonationDetailPage from './pages/donor/DonationDetailPage.jsx';
import ProfilePage from './pages/donor/ProfilePage.jsx';
import AdminPage from './pages/admin/AdminPage.jsx';
import NgoPage from './pages/ngo/NgoPage.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import GuestRoute from './routes/GuestRoute.jsx';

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

      <Route element={<ProtectedRoute role="ngo" />}>
        <Route path="/ngo" element={<TopbarLayout />}>
          <Route index element={<NgoPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="/admin" element={<TopbarLayout />}>
          <Route index element={<AdminPage />} />
        </Route>
      </Route>
    </Routes>
  );
}