import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { LandingPage } from '@/pages/LandingPage';
import { BookingPage } from '@/pages/BookingPage';
import { AdminLoginPage } from '@/pages/admin/AdminLoginPage';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { AdminAppointmentsPage } from '@/pages/admin/AdminAppointmentsPage';
import { AdminClientsPage } from '@/pages/admin/AdminClientsPage';
import { AdminServicesPage } from '@/pages/admin/AdminServicesPage';
import { AdminBarberPage } from '@/pages/admin/AdminBarberPage';
import { AdminGalleryPage } from '@/pages/admin/AdminGalleryPage';
import { AdminSettingsPage } from '@/pages/admin/AdminSettingsPage';

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Entorno Público */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/reservar" element={<BookingPage />} />

        {/* Autenticación Administrativa */}
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* Entorno Administrativo Privado (protegido por sesión + rol) */}
        <Route element={<ProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="citas" element={<AdminAppointmentsPage />} />
            <Route path="clientes" element={<AdminClientsPage />} />
            <Route path="servicios" element={<AdminServicesPage />} />
            <Route path="barbero" element={<AdminBarberPage />} />
            <Route path="galeria" element={<AdminGalleryPage />} />
            <Route path="configuracion" element={<AdminSettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
