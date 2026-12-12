import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

const mockUseAuth = vi.fn();

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}));

describe('Seguridad: protección de rutas administrativas y esquema SQL', () => {
  it('redirige a /admin/login cuando el usuario no está autenticado o no es staff', () => {
    mockUseAuth.mockReturnValue({
      loading: false,
      isAuthorizedStaff: false,
    });

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route path="/admin/login" element={<div>Pantalla Login Admin</div>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/admin" element={<div>Dashboard Privado</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Pantalla Login Admin')).toBeInTheDocument();
    expect(screen.queryByText('Dashboard Privado')).not.toBeInTheDocument();
  });

  it('permite acceso al dashboard únicamente cuando isAuthorizedStaff es true', () => {
    mockUseAuth.mockReturnValue({
      loading: false,
      isAuthorizedStaff: true,
    });

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route path="/admin/login" element={<div>Pantalla Login Admin</div>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/admin" element={<div>Dashboard Privado</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Dashboard Privado')).toBeInTheDocument();
  });

  it('incluye RLS, bloqueo transaccional atómico y snapshots históricos en la migración SQL', () => {
    const sqlPath = path.resolve(
      process.cwd(),
      'supabase/migrations/001_initial_schema.sql',
    );
    const sql = readFileSync(sqlPath, 'utf-8');

    // Protección atómica contra reservas simultáneas
    expect(sql).toContain('pg_advisory_xact_lock');
    expect(sql).toContain('idx_appointments_unique_active_slot');

    // Copias históricas inmutables en appointments
    expect(sql).toContain('service_name_snapshot');
    expect(sql).toContain('service_price_cop_snapshot');
    expect(sql).toContain('service_duration_minutes_snapshot');

    // RLS habilitado en tablas privadas
    expect(sql).toContain('alter table public.clients enable row level security');
    expect(sql).toContain('alter table public.appointments enable row level security');
    expect(sql).toContain('alter table public.appointment_addresses enable row level security');
  });
});
