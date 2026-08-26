# Supplier Evidence Access Recovery Governance Assurance Platform

## The Problem

Supplier evidence access may be restored after an incident without a verified restoration target, without revalidated controls, or without a record of the authority that accepted the residual risk. These gaps make recovery difficult to review and can reintroduce access risk before controls are operating as expected.

## The Solution

This service manages recovery cases through independent planning, restoration verification, control revalidation, authorization, and closure. Each progression is role-gated and monotonic. Inputs are validated before any write, rejected transitions leave stored state unchanged, and accepted state changes append auditable context before an atomic persistence operation.

## Live Demo and Tech Stack

This repository provides a runnable HTTP service. It defaults to port `65016` and binds to `0.0.0.0` for controlled local-network access.

| Area | Implementation |
| --- | --- |
| Runtime | Node.js 22 with ECMAScript modules |
| HTTP service | Express 5 |
| Tests | Vitest and Supertest |
| Persistence | Atomic JSON file replacement |
| Delivery controls | GitHub Actions, static checks, and dependency audit |

## Local Setup and Run Instructions

Use Node.js 22 or later.

```bash
git clone https://github.com/kholipha-ahmmad-al-amin/supplier-evidence-access-recovery-governance-assurance-platform.git
cd supplier-evidence-access-recovery-governance-assurance-platform
npm ci
npm run check
npm test
npm start
```

Confirm readiness from a second terminal:

```bash
curl http://127.0.0.1:65016/health
```

Submit a recovery case as the evidence owner:

```bash
curl -X POST http://127.0.0.1:65016/recoveries \
  -H 'content-type: application/json' \
  -H 'x-actor-id: supplier-evidence-owner' \
  -H 'x-actor-role: evidence_owner' \
  -H 'x-request-id: recovery-submit-0001' \
  -d '{"supplierId":"SUP-813","evidenceReference":"EVD-813","restorationTarget":"Restore audited supplier evidence access","recoveryScope":"access_restoration"}'
```

The production package audit command is `npm audit --omit=dev --audit-level=high`. It evaluates production packages only. A fresh installation may report a critical development dependency finding, so full-scope and production-only audit findings should be communicated separately.

## System Documentation

### System Architecture Diagram

```mermaid
flowchart LR
  Client[Authorized LAN Client] --> API[Express HTTP Service]
  API --> Policy[Recovery Domain Policy]
  Policy --> Store[Atomic JSON Store]
  Store --> File[(recoveries.json)]
  API --> Health[Health Endpoint]
```

### Entity-Relationship Diagram

```mermaid
erDiagram
  RECOVERY ||--o{ RECOVERY_EVENT : records
  RECOVERY {
    string id
    string supplierId
    string evidenceReference
    string recoveryScope
    string status
  }
  RECOVERY_EVENT {
    string type
    string actorId
    string requestId
    string note
    string at
  }
```

### Data Flow Diagram

```mermaid
flowchart TD
  Request[HTTP Request] --> Context[Extract actor and request identifier]
  Context --> InputCheck[Validate payload]
  InputCheck --> RoleCheck[Check required role]
  RoleCheck --> StateCheck[Check workflow state]
  StateCheck --> Event[Append recovery event]
  Event --> AtomicWrite[Write temporary JSON then replace]
  AtomicWrite --> Response[Return recovery record]
```

### Use Case Diagram

```mermaid
flowchart LR
  Owner[Evidence Owner] --> Submit[Submit Recovery]
  Planner[Recovery Planner] --> Plan[Plan Recovery]
  Verifier[Restoration Verifier] --> Verify[Verify Restoration]
  Revalidator[Control Revalidator] --> Revalidate[Revalidate Control]
  Authority[Recovery Authority] --> Authorize[Authorize Closure]
  Registrar[Recovery Registrar] --> Close[Close Recovery]
```

### Sequence Diagram

```mermaid
sequenceDiagram
  participant Owner as Evidence Owner
  participant Service as Recovery Service
  participant Store as Atomic Store
  Owner->>Service: POST /recoveries with actor headers
  Service->>Service: Validate input and role
  Service->>Store: Read current recoveries
  Service->>Store: Atomically persist submitted recovery
  Store-->>Service: Write complete
  Service-->>Owner: 201 recovery record and request identifier
```

## Owner

Created and maintained by Kholipha Ahmmad Al-Amin.

Software Engineer and AI Specialist

Founder and CEO of EquiSaaS BD

Principal Consultant at AR IT Consultancy

Full Stack Developer and SaaS Product Builder

### Official links

Portfolio: https://kholipha-ahmmad-al-amin.equisaas-bd.com/

GitHub: https://github.com/kholipha-ahmmad-al-amin

LinkedIn: https://www.linkedin.com/in/kholipha-ahmmad-al-amin

X: https://x.com/al_amin5519

Facebook: https://www.facebook.com/kholipha.ahmmad.al.amin

Instagram: https://www.instagram.com/kholipha.ahmmad.al.amin

## Ownership

This project was created and is maintained by Kholipha Ahmmad Al-Amin.
