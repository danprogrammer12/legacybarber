import { describe, expect, it } from 'vitest';
import {
  validateAddressStep,
  validateBookingPayload,
  validateClientStep,
} from '@/lib/validation';

describe('Validaciones de reservas, direcciones y clientes', () => {
  it('exige ciudad habilitada, dirección completa y tipo de vivienda, pero permite barrio vacío u opcional', () => {
    const missingErrors = validateAddressStep({
      zone_id: '',
      full_address: 'Cll',
      property_type: 'invalid',
    });

    expect(missingErrors.zone_id).toBeDefined();
    expect(missingErrors.full_address).toBeDefined();
    expect(missingErrors.property_type).toBeDefined();

    const validWithoutNeighborhood = validateAddressStep({
      zone_id: 'zone-uuid-1',
      full_address: 'Calle 72 # 50 - 36',
      property_type: 'house',
    });

    expect(Object.keys(validWithoutNeighborhood)).toHaveLength(0);
  });

  it('valida datos del cliente con teléfono obligatorio y correo electrónico opcional', () => {
    const invalid = validateClientStep({
      client_full_name: 'Al',
      client_phone: '123',
      client_email: 'correo-invalido',
    });

    expect(invalid.client_full_name).toBeDefined();
    expect(invalid.client_phone).toBeDefined();
    expect(invalid.client_email).toBeDefined();

    const validNoEmail = validateClientStep({
      client_full_name: 'Daniel Peñaloza',
      client_phone: '+57 300 123 4567',
      client_email: '',
    });

    expect(Object.keys(validNoEmail)).toHaveLength(0);
  });

  it('valida una reserva completa lista para enviarse al RPC atómico', () => {
    const errors = validateBookingPayload({
      service_id: 'svc-1',
      appointment_date: '2026-12-15',
      start_time: '10:00',
      zone_id: 'zone-1',
      neighborhood: 'El Prado',
      full_address: 'Calle 72 # 50 - 36',
      property_type: 'apartment',
      unit_details: 'Apto 201, Torre 3',
      client_full_name: 'Daniel Peñaloza',
      client_phone: '+57 300 123 4567',
      client_email: 'daniel@example.com',
    });

    expect(Object.keys(errors)).toHaveLength(0);
  });
});
