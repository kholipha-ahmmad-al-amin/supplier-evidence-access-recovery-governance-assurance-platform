import { inputError } from './errors.mjs';
export const text = (value, name) => { if (typeof value !== 'string' || !value.trim()) throw inputError(`${name} is required`); return value.trim(); };
export const recoveryScope = (value) => { value = text(value, 'recovery scope'); if (!['access_restoration', 'evidence_reconstruction', 'control_reinstatement'].includes(value)) throw inputError('recovery scope is invalid'); return value; };
export const actor = (headers) => ({ id: headers['x-actor-id'], role: headers['x-actor-role'] });
