import { describe, expect, it } from 'vitest';
import { PostgresDecisionStore } from '../src/persistence/postgres-decision-store.js';

describe('PostgresDecisionStore config validation', () => {
  const base = {
    host: 'localhost',
    port: 5432,
    database: 'irp',
    user: 'irp',
    password: '',
  };

  it('rejects blank host, database or user', () => {
    expect(() => new PostgresDecisionStore({ ...base, host: '   ' }).assertValidConfig()).toThrow(/host, database, and user/);
    expect(() => new PostgresDecisionStore({ ...base, database: '' }).assertValidConfig()).toThrow(/host, database, and user/);
    expect(() => new PostgresDecisionStore({ ...base, user: ' ' }).assertValidConfig()).toThrow(/host, database, and user/);
  });

  it('rejects invalid port', () => {
    expect(() => new PostgresDecisionStore({ ...base, port: 0 }).assertValidConfig()).toThrow(/valid port/);
    expect(() => new PostgresDecisionStore({ ...base, port: 70000 }).assertValidConfig()).toThrow(/valid port/);
    expect(() => new PostgresDecisionStore({ ...base, port: 5432.5 }).assertValidConfig()).toThrow(/valid port/);
  });

  it('rejects invalid max connections', () => {
    expect(() => new PostgresDecisionStore({ ...base, max: 0 }).assertValidConfig()).toThrow(/max >= 1/);
    expect(() => new PostgresDecisionStore({ ...base, max: -1 }).assertValidConfig()).toThrow(/max >= 1/);
  });

  it('accepts valid configuration', () => {
    expect(() => new PostgresDecisionStore(base).assertValidConfig()).not.toThrow();
    expect(() => new PostgresDecisionStore({ ...base, max: 20, ssl: true }).assertValidConfig()).not.toThrow();
  });
});
