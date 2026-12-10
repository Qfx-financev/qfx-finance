# QFX Finance unified platform implementation

## Goal

Extend the existing QFX Finance application into one platform with one customer identity, one administrator control panel, and two separately governed product domains:

- Investment plans and investment accounts.
- Bitcoin cloud-mining plans and mining contracts.

The customer and administrator applications must use the same API and PostgreSQL database. Product-specific terms, lifecycle states, reporting, fees, and risk disclosures remain separate.

## Existing architecture

- `apps/client`: Next.js customer application.
- `apps/admin`: Next.js administrator application.
- `apps/api`: NestJS API.
- `prisma/schema.prisma`: PostgreSQL data model.
- Redis is configured for shared runtime services.

The repository already has user authentication, KYC, wallet, transaction, investment, and admin modules. The mining domain and a combined product-management interface are not yet implemented.

## Delivery phases

### Phase 1 — Safety and baseline
- Remove fabricated homepage metrics and fixed daily-return marketing.
- Keep the investment and mining catalogue in pre-launch state until product approvals and operational evidence exist.
- Remove insecure seed defaults and placeholder wallet addresses before production deployment.
- Audit the current investment scheduler and existing customer obligations before changing or disabling any financial calculation.
- Confirm dependency compatibility and build/test the current applications.

### Phase 2 — Shared product catalogue
- Introduce a common product-plan catalogue with category `INVESTMENT` or `CLOUD_MINING`.
- Store product-specific configuration without mixing the two contract types.
- Admin can create, edit, archive, and publish/unpublish plans.
- Publishing/activation must be blocked unless required legal and operational readiness checks are satisfied.
- Investment plans have term, currency, minimum/maximum subscription, fees, valuation/settlement method, and risk disclosures. Do not configure fixed or guaranteed daily returns.
- Mining plans have contract duration, hashrate unit/quantity, pricing, maintenance/pool fees, payout basis, provider/equipment reference, and evidence/reporting source. Do not invent hashrate, mining output, or provider data.

### Phase 3 — Mining operations
- Add mining contract records, provider/equipment references, hashrate observations, pool statistics, fee records, payout statements, and exception handling.
- Integrate a real mining provider or verified mining-pool infrastructure only after credentials, API documentation, and operational access are supplied.
- Mining calculator estimates must be clearly labelled estimates and must never create a payout or customer balance credit.

### Phase 4 — Unified administrator and customer experience
- One admin authentication and role/permission system.
- Admin navigation groups: Overview, Customers/KYC, Investment Plans, Mining Plans, Investment Accounts, Mining Contracts, Deposits & Withdrawals, Ledger/Transactions, Reports, Audit Log, Settings.
- One customer sign-in with separate Investment and Mining sections.
- Shared account overview, notifications, support and transaction history.
- Separate product statements and contract documents.

### Phase 5 — Financial controls and testing
- Use an auditable double-entry ledger for posted balance movements; never rely on a mutable balance field as the sole source of truth.
- Record admin identity, timestamp, reason and evidence for approvals and adjustments.
- Enforce idempotency and atomic database transactions for payment approvals.
- Separate pending, verified, posted, reversed and failed states.
- Add unit, integration, authorization, migration, backup/restore and end-to-end tests.
- Do not migrate or overwrite existing customer, wallet, investment, or transaction records without a reviewed migration and verified backup.

### Phase 6 — Deployment
- Build and test all three applications and the database migration in staging.
- Confirm the actual LiteHost plan supports the required Node.js processes, PostgreSQL, Redis, Docker (if used), persistent volumes, background workers and WebSockets.
- If the current hosting plan does not support these services, agree a compatible deployment target before switching DNS or production traffic.
- Deploy only after staging acceptance, verified backups, secrets configuration, SSL, monitoring, rollback procedure and production smoke tests.

## Mandatory release gates

1. No invented customer numbers, AUM, returns, testimonials, mining equipment, provider partnerships, hashrate, payouts or regulator authorisation.
2. Investment and mining subscriptions remain disabled until the relevant legal and operational checks are documented.
3. No live deposits, withdrawals or automated return distribution during development or demo testing.
4. Never put private API keys, administrator passwords, JWT secrets, or wallet private keys in Git.
5. Preserve existing customer balances and transaction history; reconcile any legacy balance model before changing it.
6. Keep production deployment separate from development branches until tested and explicitly approved.

## Known repository risks to resolve

- The existing public homepage contains unverified AUM, investor-count and average daily-return figures.
- The current investment service includes an automated daily ROI distribution job. Its treatment must be reconciled against existing customer terms and legal review before removal or migration.
- The seed script contains a hard-coded fallback administrator password and example wallet addresses. These must not be used in production.
- The root package declares Prisma 7 while the API package declares Prisma 5; dependency and schema compatibility must be resolved before database migrations.
- The example environment file includes a `NEXT_PUBLIC_ADMIN_SECRET` variable; secrets must never be exposed to browser bundles.

## Current status

- Existing repository identified: `Qfx-financev/qfx-finance`.
- Build branch created: `unified-platform-build`.
- First change: public homepage updated to remove fabricated performance metrics and show both product categories as pre-launch.
- No production website or customer data has been changed.
