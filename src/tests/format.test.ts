import { describe, expect, it } from 'vitest';
import { formatCOP, formatTime12h, normalizePhone } from '@/lib/format';

describe('format utilities', () => {
  it('formats COP currency consistently', () => {
    const formatted = formatCOP(25000);
    expect(formatted).toContain('25.000');
    expect(formatted).toContain('COP');
  });

  it('formats 24h time strings into 12h Spanish format', () => {
    expect(formatTime12h('09:00')).toBe('9:00 a. m.');
    expect(formatTime12h('12:30')).toBe('12:30 p. m.');
    expect(formatTime12h('17:00')).toBe('5:00 p. m.');
  });

  it('normalizes phone numbers preserving digits and leading +', () => {
    expect(normalizePhone('+57 300 123-4567')).toBe('+573001234567');
  });
});
