import { describe, it, expect } from 'vitest';
import { validateEnv } from './env.js';

describe('validateEnv', () => {
  it('applies the default values only when DATABASE_URL is informed', () => {
    const env = validateEnv({ DATABASE_URL: 'postgres://u:p@localhost:5432/db' });

    expect(env.PORT).toBe(3001);
    expect(env.NODE_ENV).toBe('development');
    expect(env.CORS_ORIGIN).toBe('http://localhost:3000');
  });

  it('converts PORT to number', () => {
    const env = validateEnv({ DATABASE_URL: 'postgres://u:p@localhost:5432/db', PORT: '4000' });
    expect(env.PORT).toBe(4000);
  });

  it('throws descriptive error when DATABASE_URL is missing', () => {
    expect(() => validateEnv({})).toThrow(/DATABASE_URL/);
  });

  it('rejects a non-postgres DATABASE_URL', () => {
    expect(() => validateEnv({ DATABASE_URL: 'mysql://localhost/db' })).toThrow(/DATABASE_URL/);
  });
});