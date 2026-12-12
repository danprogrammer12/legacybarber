import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, Calendar, DollarSign, Scissors, Users } from 'lucide-react';
import {
  fetchAdminAppointments,
  fetchAdminClients,
  fetchAdminServices,
} from '@/services/adminApi';
import {
  APPOINTMENT_STATUS_LABELS,
  formatCOP,
  formatDateLongES,
  formatTime12h,
  getTodayBogotaISO,
} from '@/lib/format';
import type { Appointment, Client, Service } from '@/types/database';

const PIE_COLORS = ['#7C6242', '#9A7D56', '#D8C6AA', '#333333', '#A7A9AC'];

export function AdminDashboardPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const todayISO = useMemo(() => getTodayBogotaISO(), []);

  useEffect(() => {
    let active = true;
    Promise.all([fetchAdminAppointments(), fetchAdminClients(), fetchAdminServices()])
      .then(([appts, cls, svcs]) => {
        if (!active) return;
        setAppointments(appts);
        setClients(cls);
        setServices(svcs);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'Error al cargar métricas.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const metrics = useMemo(() => {
    const todayAppts = appointments.filter(
      (a) => a.appointment_date === todayISO && a.status !== 'cancelled',
    );
    const todayRevenue = todayAppts.reduce(
      (sum, a) => sum + Number(a.service_price_cop_snapshot || 0),
      0,
    );
    const activeServicesCount = services.filter((s) => s.is_active).length;

    const upcoming = appointments
      .filter((a) => a.appointment_date >= todayISO && a.status === 'confirmed')
      .sort((a, b) =>
        `${a.appointment_date} ${a.start_time}`.localeCompare(
          `${b.appointment_date} ${b.start_time}`,
        ),
      )
      .slice(0, 6);

    const recentHistory = appointments.slice(0, 6);

    // Ingresos de los últimos 7 días (reales de la base de datos)
    const last7Days: { date: string; label: string; revenue: number }[] = [];
    const [y, m, d] = todayISO.split('-').map(Number);
    for (let offset = 6; offset >= 0; offset--) {
      const dt = new Date(Date.UTC(y, m - 1, d - offset, 12, 0, 0));
      const iso = dt.toISOString().slice(0, 10);
      const label = new Intl.DateTimeFormat('es-CO', {
        weekday: 'short',
        timeZone: 'UTC',
      }).format(dt);
      const rev = appointments
        .filter((a) => a.appointment_date === iso && a.status !== 'cancelled')
        .reduce((sum, a) => sum + Number(a.service_price_cop_snapshot || 0), 0);
      last7Days.push({ date: iso, label, revenue: rev });
    }

    const weekRevenue = last7Days.reduce((acc, item) => acc + item.revenue, 0);

    // Distribución real de servicios solicitados (citas no canceladas)
    const nonCancelled = appointments.filter((a) => a.status !== 'cancelled');
    const counts = new Map<string, number>();
    for (const appt of nonCancelled) {
      counts.set(
        appt.service_name_snapshot,
        (counts.get(appt.service_name_snapshot) ?? 0) + 1,
      );
    }
    const totalCount = nonCancelled.length || 1;
    const serviceDistribution = Array.from(counts.entries())
      .map(([name, count]) => ({
        name,
        count,
        pct: Math.round((count / totalCount) * 100),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      todayCount: todayAppts.length,
      totalClients: clients.length,
      activeServicesCount,
      todayRevenue,
      upcoming,
      recentHistory,
      last7Days,
      weekRevenue,
      serviceDistribution,
    };
  }, [appointments, clients, services, todayISO]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-2xl border border-brand-beige bg-white" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-brand-carbon">Dashboard</h1>
        <p className="mt-1 text-sm text-brand-charcoal">
          Resumen general de tu barbería en tiempo real ({formatDateLongES(todayISO)}).
        </p>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="lv-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-brand-charcoal">Citas de hoy</span>
            <Calendar className="h-4 w-4 text-brand-sandAccent" />
          </div>
          <p className="mt-3 font-serif text-3xl font-bold text-brand-carbon">
            {metrics.todayCount}
          </p>
        </div>

        <div className="lv-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-brand-charcoal">Total de clientes</span>
            <Users className="h-4 w-4 text-brand-sandAccent" />
          </div>
          <p className="mt-3 font-serif text-3xl font-bold text-brand-carbon">
            {metrics.totalClients}
          </p>
        </div>

        <div className="lv-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-brand-charcoal">Servicios activos</span>
            <Scissors className="h-4 w-4 text-brand-sandAccent" />
          </div>
          <p className="mt-3 font-serif text-3xl font-bold text-brand-carbon">
            {metrics.activeServicesCount}
          </p>
        </div>

        <div className="lv-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-brand-charcoal">Ingresos de hoy</span>
            <DollarSign className="h-4 w-4 text-brand-sandAccent" />
          </div>
          <p className="mt-3 font-serif text-2xl font-bold text-brand-carbon">
            {formatCOP(metrics.todayRevenue)}
          </p>
        </div>
      </div>

      {/* Próximas citas + Gráficos */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lv-card p-5 sm:p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-xl font-semibold text-brand-carbon">
                Próximas citas pendientes de atención
              </h2>
              <p className="text-xs text-brand-charcoal">Citas confirmadas desde hoy en adelante.</p>
            </div>
            <Link
              to="/admin/citas"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-sandAccent hover:text-brand-carbon"
            >
              Ver todas
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 divide-y divide-brand-beige/70">
            {metrics.upcoming.length === 0 ? (
              <p className="py-8 text-center text-xs text-brand-charcoal">
                No tienes próximas citas confirmadas registradas todavía.
              </p>
            ) : (
              metrics.upcoming.map((appt) => (
                <div
                  key={appt.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                >
                  <div>
                    <p className="text-sm font-semibold text-brand-carbon">
                      {appt.client?.full_name ?? 'Cliente'} ·{' '}
                      <span className="font-normal text-brand-charcoal">
                        {appt.service_name_snapshot}
                      </span>
                    </p>
                    <p className="text-xs text-brand-charcoal">
                      {appt.appointment_date} · {formatTime12h(appt.start_time)}
                      {appt.address ? ` · ${appt.address.city_name}` : ''}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
                    {APPOINTMENT_STATUS_LABELS[appt.status]}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lv-card p-5 sm:p-6 lg:col-span-5">
          <h2 className="font-serif text-xl font-semibold text-brand-carbon">
            Servicios más solicitados
          </h2>
          <p className="text-xs text-brand-charcoal">Distribución real de citas registradas.</p>

          {metrics.serviceDistribution.length === 0 ? (
            <div className="py-12 text-center text-xs text-brand-charcoal">
              Aún no hay citas registradas para calcular distribución.
            </div>
          ) : (
            <div className="mt-4 flex flex-col items-center gap-4">
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={metrics.serviceDistribution}
                      dataKey="count"
                      nameKey="name"
                      innerRadius={45}
                      outerRadius={72}
                      paddingAngle={2}
                    >
                      {metrics.serviceDistribution.map((entry, idx) => (
                        <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="w-full space-y-2 text-xs">
                {metrics.serviceDistribution.map((item, idx) => (
                  <li key={item.name} className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-brand-charcoal">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                      />
                      {item.name}
                    </span>
                    <span className="font-semibold text-brand-carbon">{item.pct}%</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Gráfico de ingresos 7 días + Historial reciente */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lv-card p-5 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-serif text-xl font-semibold text-brand-carbon">
                Ingresos de los últimos 7 días
              </h2>
              <p className="text-xs text-brand-charcoal">Calculados con el valor histórico de cada cita.</p>
            </div>
            <p className="font-serif text-xl font-bold text-brand-carbon">
              {formatCOP(metrics.weekRevenue)}
            </p>
          </div>

          <div className="mt-5 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics.last7Days}>
                <defs>
                  <linearGradient id="lvRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#9A7D56" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#9A7D56" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#333333' }} />
                <YAxis tick={{ fontSize: 11, fill: '#A7A9AC' }} />
                <Tooltip formatter={(val: number) => formatCOP(val)} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#7C6242"
                  strokeWidth={2}
                  fill="url(#lvRevenueGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lv-card p-5 sm:p-6 lg:col-span-5">
          <h2 className="font-serif text-xl font-semibold text-brand-carbon">Historial reciente</h2>
          <p className="text-xs text-brand-charcoal">Últimas citas registradas en el sistema.</p>

          <div className="mt-4 divide-y divide-brand-beige/70">
            {metrics.recentHistory.length === 0 ? (
              <p className="py-8 text-center text-xs text-brand-charcoal">
                Sin actividad reciente.
              </p>
            ) : (
              metrics.recentHistory.map((appt) => (
                <div key={appt.id} className="flex items-center justify-between py-3 text-xs">
                  <div>
                    <p className="font-semibold text-brand-carbon">
                      {appt.client?.full_name ?? 'Cliente'}
                    </p>
                    <p className="text-brand-charcoal">
                      {appt.service_name_snapshot} · {appt.appointment_date}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-brand-carbon">
                      {formatCOP(appt.service_price_cop_snapshot)}
                    </p>
                    <p className="text-[11px] text-brand-silver">
                      {APPOINTMENT_STATUS_LABELS[appt.status]}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
