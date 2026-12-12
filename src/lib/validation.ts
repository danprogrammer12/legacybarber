import type { CreateBookingPayload } from '@/types/database';
import { normalizePhone } from './format';

export interface ValidationErrors {
  [field: string]: string;
}

export function validateAddressStep(data: {
  zone_id: string;
  full_address: string;
  property_type: string;
}): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!data.zone_id.trim()) {
    errors.zone_id = 'Selecciona una ciudad habilitada.';
  }

  if (data.full_address.trim().length < 5) {
    errors.full_address = 'Ingresa una dirección completa válida (mínimo 5 caracteres).';
  }

  if (!['house', 'apartment', 'office', 'other'].includes(data.property_type)) {
    errors.property_type = 'Selecciona el tipo de vivienda.';
  }

  return errors;
}

export function validateClientStep(data: {
  client_full_name: string;
  client_phone: string;
  client_email?: string;
}): ValidationErrors {
  const errors: ValidationErrors = {};

  if (data.client_full_name.trim().length < 3) {
    errors.client_full_name = 'Ingresa tu nombre completo.';
  }

  const digits = normalizePhone(data.client_phone).replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) {
    errors.client_phone = 'Ingresa un número de teléfono o WhatsApp válido.';
  }

  if (data.client_email && data.client_email.trim().length > 0) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.client_email.trim())) {
      errors.client_email = 'El correo electrónico no tiene un formato válido.';
    }
  }

  return errors;
}

export function validateBookingPayload(payload: CreateBookingPayload): ValidationErrors {
  const errors: ValidationErrors = {
    ...validateAddressStep(payload),
    ...validateClientStep(payload),
  };

  if (!payload.service_id) {
    errors.service_id = 'Debes seleccionar un servicio.';
  }
  if (!payload.appointment_date) {
    errors.appointment_date = 'Debes seleccionar una fecha.';
  }
  if (!payload.start_time) {
    errors.start_time = 'Debes seleccionar una hora disponible.';
  }

  return errors;
}
