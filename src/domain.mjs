import { conflict, forbidden, missing } from './errors.mjs';
import { recoveryScope, text } from './validation.mjs';

const transitions = {
  plan: { from: 'submitted', to: 'planned', role: 'recovery_planner', event: 'recovery_planned' },
  verifyRestoration: { from: 'planned', to: 'restoration_verified', role: 'restoration_verifier', event: 'recovery_restoration_verified' },
  revalidateControl: { from: 'restoration_verified', to: 'control_revalidated', role: 'control_revalidator', event: 'recovery_control_revalidated' },
  authorize: { from: 'control_revalidated', to: 'authorized', role: 'recovery_authority', event: 'recovery_authorized' },
  close: { from: 'authorized', to: 'closed', role: 'recovery_registrar', event: 'recovery_closed' }
};

const timestamp = () => new Date().toISOString();
const requireRole = (actor, role) => { if (!actor?.id || actor.role !== role) throw forbidden(`role ${role} is required`); };
export class RecoveryService {
  constructor(store) { this.store = store; }
  submit(input, actor, requestId) {
    requireRole(actor, 'evidence_owner'); const database = this.store.read(); const now = timestamp();
    const recovery = { id: crypto.randomUUID(), supplierId: text(input.supplierId, 'supplier id'), evidenceReference: text(input.evidenceReference, 'evidence reference'), restorationTarget: text(input.restorationTarget, 'restoration target'), recoveryScope: recoveryScope(input.recoveryScope), status: 'submitted', createdAt: now, updatedAt: now, events: [{ type: 'recovery_submitted', actorId: actor.id, requestId, at: now }] };
    database.recoveries.push(recovery); this.store.write(database); return recovery;
  }
  transition(id, action, input, actor, requestId) {
    const policy = transitions[action]; if (!policy) throw missing('action was not found'); requireRole(actor, policy.role); const database = this.store.read(); const recovery = database.recoveries.find((entry) => entry.id === id); if (!recovery) throw missing('recovery was not found'); if (recovery.status !== policy.from) throw conflict(`recovery must be ${policy.from}`);
    const note = text(input.note, 'note'); const now = timestamp(); recovery.status = policy.to; recovery.updatedAt = now; recovery.events.push({ type: policy.event, actorId: actor.id, requestId, note, at: now }); database.recoveries = database.recoveries.map((entry) => entry.id === id ? recovery : entry); this.store.write(database); return recovery;
  }
  get(id) { const recovery = this.store.read().recoveries.find((entry) => entry.id === id); if (!recovery) throw missing('recovery was not found'); return recovery; }
}
