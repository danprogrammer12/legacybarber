import { AlertTriangle } from 'lucide-react';

interface SupabaseNoticeProps {
  title?: string;
  message?: string;
}

export function SupabaseNotice({
  title = 'Conexión a Supabase pendiente de configurar',
  message = 'Copia .env.example a .env con VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY, y ejecuta las migraciones SQL de supabase/migrations/ para cargar datos reales.',
}: SupabaseNoticeProps) {
  return (
    <div className="rounded-2xl border border-brand-sand bg-brand-beige/40 p-5 text-left">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-brand-sandAccent" />
        <div>
          <p className="text-sm font-semibold text-brand-carbon">{title}</p>
          <p className="mt-1 text-xs leading-relaxed text-brand-charcoal">{message}</p>
        </div>
      </div>
    </div>
  );
}
