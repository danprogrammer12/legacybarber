import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, Clock, Home, MapPin, Phone, Printer, User } from 'lucide-react';
import { formatCOP, formatDateLongES, formatTime12h } from '@/lib/format';
import type { BookingConfirmation } from '@/types/database';

interface BookingReceiptProps {
  confirmation: BookingConfirmation;
  onNewBooking: () => void;
}

export function BookingReceipt({ confirmation, onNewBooking }: BookingReceiptProps) {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="lv-card overflow-hidden p-6 sm:p-10">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.25em] text-brand-sandAccent">
            Reserva Confirmada
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-brand-carbon">
            ¡Tu cita está agendada!
          </h2>
          <p className="mt-2 text-sm text-brand-charcoal">
            Guarda tu código de comprobante. Nuestro barbero asistirá puntualmente a la dirección
            indicada.
          </p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-brand-sand bg-brand-warm px-5 py-2">
            <span className="text-xs uppercase tracking-wider text-brand-charcoal">Código:</span>
            <span className="font-mono text-sm font-bold text-brand-carbon">
              {confirmation.booking_code}
            </span>
          </div>
        </div>

        <div className="mt-8 grid gap-4 rounded-2xl border border-brand-beige bg-brand-warm/70 p-5 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <Calendar className="mt-0.5 h-4 w-4 text-brand-sandAccent" />
            <div>
              <p className="text-[11px] uppercase tracking-wider text-brand-silver">Fecha y hora</p>
              <p className="text-sm font-semibold capitalize text-brand-carbon">
                {formatDateLongES(confirmation.appointment_date)}
              </p>
              <p className="text-xs text-brand-charcoal">
                {formatTime12h(confirmation.start_time)} – {formatTime12h(confirmation.end_time)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-4 w-4 text-brand-sandAccent" />
            <div>
              <p className="text-[11px] uppercase tracking-wider text-brand-silver">Servicio</p>
              <p className="text-sm font-semibold text-brand-carbon">{confirmation.service_name}</p>
              <p className="text-xs text-brand-charcoal">
                {confirmation.service_duration_minutes} min ·{' '}
                {formatCOP(confirmation.service_price_cop)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <User className="mt-0.5 h-4 w-4 text-brand-sandAccent" />
            <div>
              <p className="text-[11px] uppercase tracking-wider text-brand-silver">Cliente</p>
              <p className="text-sm font-semibold text-brand-carbon">
                {confirmation.client_full_name}
              </p>
              <p className="inline-flex items-center gap-1 text-xs text-brand-charcoal">
                <Phone className="h-3 w-3" />
                {confirmation.client_phone}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-4 w-4 text-brand-sandAccent" />
            <div>
              <p className="text-[11px] uppercase tracking-wider text-brand-silver">
                Dirección del domicilio
              </p>
              <p className="text-sm font-semibold text-brand-carbon">{confirmation.full_address}</p>
              <p className="text-xs text-brand-charcoal">
                {confirmation.city_name}
                {confirmation.neighborhood ? ` · ${confirmation.neighborhood}` : ''}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => window.print()}
            className="lv-btn-outline"
          >
            <Printer className="h-4 w-4" />
            Imprimir comprobante
          </button>
          <button type="button" onClick={onNewBooking} className="lv-btn-sand">
            Agendar otra cita
          </button>
          <Link to="/" className="lv-btn-primary">
            <Home className="h-4 w-4" />
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
