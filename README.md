# LEGACY VISION — Plataforma Web de Barbería Premium a Domicilio

Aplicación web full-stack responsive para **LEGACY VISION**, compuesta por:
1. **Sitio público** (landing page de marca + catálogo dinámico + cobertura + contacto).
2. **Motor de reservas a domicilio en 5 pasos** con cálculo de disponibilidad en el servidor (zona horaria `America/Bogota`) y protección atómica contra reservas simultáneas.
3. **Panel administrativo privado** protegido por Supabase Auth + Row Level Security (RLS) para gestionar citas, clientes, servicios, barbero, galería y configuración del negocio.

---

## Arquitectura y Tecnologías

| Capa | Tecnología |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS 3, React Router 7 |
| **Gráficos e Iconografía** | Recharts, Lucide React |
| **Backend & Base de Datos** | Supabase (PostgreSQL, RPC transaccionales, Storage) |
| **Autenticación & Seguridad** | Supabase Auth + Row Level Security (RLS) + bloqueo atómico `pg_advisory_xact_lock` |
| **Pruebas** | Vitest + Testing Library |
| **Despliegue** | Vercel (`vercel.json` incluido con SPA rewrites y cabeceras de seguridad) |

---

## Decisiones Técnicas Clave

1. **Disponibilidad calculada en el backend (PostgreSQL RPC `get_available_slots`)**:
   - Respeta simultáneamente jornada laboral (`09:00` – `19:00` por defecto), duración del servicio, tiempo de desplazamiento entre citas consecutivas (`45` o `60` minutos), capacidad máxima diaria (`15` citas por defecto), días recurrentes de descanso y fechas especiales/vacaciones.
   - El desplazamiento se aplica entre citas consecutivas y **nunca** después de la última cita del día.
   - Opera en zona horaria `America/Bogota`.
2. **Protección atómica contra reservas simultáneas (RPC `create_public_booking`)**:
   - Ejecuta `pg_advisory_xact_lock` por fecha dentro de la transacción para serializar reservas concurrentes, revalidando disponibilidad, capacidad y desplazamiento en el servidor antes de confirmar.
   - Reforzado con índice único parcial `idx_appointments_unique_active_slot` sobre `(appointment_date, start_time) WHERE status <> 'cancelled'`.
3. **Copias históricas inmutables en citas**:
   - Cada registro en `appointments` guarda `service_name_snapshot`, `service_price_cop_snapshot`, `service_duration_minutes_snapshot` y `travel_buffer_minutes_snapshot`. Modificar precios o duraciones en `services` no altera las reservas anteriores.
4. **Privacidad y RLS estricto**:
   - Los usuarios anónimos **no** tienen permisos `SELECT` sobre `clients`, `appointments` ni `appointment_addresses`.
   - El frontend utiliza únicamente `VITE_SUPABASE_ANON_KEY`; nunca se expone `service_role`.

---

## Estructura del Proyecto

```text
legacy-vision/
├── public/brand/                  # Emblema oficial LEGACY VISION (SVG)
├── supabase/migrations/
│   ├── 001_initial_schema.sql     # Tablas, índices, RLS, RPCs y datos iniciales
│   └── 002_storage_and_admin_helpers.sql  # Bucket de imágenes y políticas Storage
├── src/
│   ├── components/
│   │   ├── admin/                 # Layout administrativo responsive
│   │   ├── auth/                  # ProtectedRoute
│   │   ├── booking/               # Calendario interactivo y comprobante
│   │   ├── common/                # BrandLogo, SupabaseNotice
│   │   └── public/                # Navbar, Hero, Filosofía, Servicios, Barbero, Galería, Cobertura, Contacto, Footer
│   ├── contexts/                  # AuthContext (sesión y verificación de rol)
│   ├── lib/                       # supabase.ts, availability.ts, validation.ts, format.ts
│   ├── pages/                     # LandingPage, BookingPage y módulos /admin/*
│   ├── services/                  # publicApi.ts y adminApi.ts
│   ├── tests/                     # Suite Vitest + Testing Library
│   └── types/                     # Contratos TypeScript de la base de datos
├── .env.example
├── vercel.json
└── package.json
```

---

## Configuración Inicial (Supabase + Entorno Local)

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar variables de entorno

Copia `.env.example` a `.env` y completa con tus credenciales de Supabase (**Project Settings → API**):

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-clave-publica-anon-de-supabase
```

### 3. Ejecutar migraciones en Supabase

En el **SQL Editor** de tu proyecto Supabase, ejecuta en orden:
1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_storage_and_admin_helpers.sql`

### 4. Crear usuario administrador

1. Crea un usuario en **Supabase Dashboard → Authentication → Users** (email + contraseña).
2. Ejecuta en el SQL Editor para asignarle rol `admin` en `public.profiles`:

```sql
insert into public.profiles (id, full_name, email, role)
select id, 'Administrador Legacy Vision', email, 'admin'
from auth.users
where email = 'admin@legacyvision.co'
on conflict (id) do update set role = 'admin';
```

### 5. Ejecutar en desarrollo y pruebas

```bash
npm run dev      # Servidor de desarrollo Vite
npm run test     # Ejecutar suite completa de pruebas automatizadas
npm run build    # Verificación TypeScript + compilación de producción
```

---

## Despliegue en Vercel

1. Importa la carpeta `legacy-vision` como Root Directory en Vercel.
2. Configura `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en **Environment Variables**.
3. Vercel aplicará automáticamente `vercel.json` para el enrutamiento SPA y cabeceras HTTP de seguridad.
