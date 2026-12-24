# NewLife Matrimony — Production Operations, Backup, Recovery & AMC Guide

## 1. Database Backup Strategy

### Covered Entities
- Customer accounts & matrimonial profiles (`profiles`, `profile_education`, `profile_employment`, `profile_family`, `partner_preferences`)
- Photographs & ID verification records (`profile_photos`, `id_verifications`)
- Engagement (`interests`, `shortlists`, `matches`, `conversations`, `messages`, `notifications`)
- Commercial (`membership_plans`, `subscriptions`, `contact_unlocks`, `payments`, `audit_logs`)

### Schedule, Retention & Storage
- **Production (Supabase PostgreSQL)**: Enable daily automated backups (retained 30 days) + pre-migration manual `pg_dump` snapshots stored in encrypted private cloud storage (never in `public/` or Git).
- **Local / Staging Verification**: Run `npm run backup:verify` to write a checksummed snapshot to `backups/` (gitignored, non-public) and verify restoration into an isolated temp target.

---

## 2. Recovery Runbooks

1. **Database Failure**: Restore latest verified Supabase daily snapshot (or Point-in-Time Recovery) to a staging branch first, verify row counts (`profiles <= 100`), then promote/restore production.
2. **Deployment Failure**: In Vercel Dashboard -> **Deployments**, click **Promote to Production** on the last known healthy deployment (`Instant Rollback`).
3. **Accidental Data Modification**: Inspect `audit_logs` for the timestamp/actor, extract the affected rows from the pre-change backup snapshot, and restore selectively without truncating live tables.
4. **File Storage Failure**: Private buckets (`profile-photos`, `id-documents`) are backed by Supabase Storage; restore bucket objects from scheduled encrypted syncs.
5. **Application Downtime**: Probe `GET /index/api/health` (returns `200` with DB connectivity and capacity stats, or `503` if degraded). Check Vercel Function Logs and Supabase status.

---

## 3. Application & Infrastructure Monitoring

- **Health Probe**: `GET /index/api/health` (`Cache-Control: no-store`) — configure external uptime monitoring (e.g., 5-minute interval) on this endpoint.
- **Structured Logging** (`src/lib/logger.ts`): Emits JSON logs with `ts`, `level`, `module`, `correlationId`, and `event`. Automatically redacts `password`, `password_hash`, `token`, `secret`, `code_hash`, `code`, `otp`, `razorpay_signature`, `authorization`, `storage_path`, and `document_url`.
- **Alert Thresholds**:
  - Repeated `admin_login_failed` or `429` rate-limit spikes
  - `payment_signature_mismatch` or `webhook_payment_failed`
  - Customer capacity reaching `>= 90 / 100`
  - Supabase DB/Storage or Vercel bandwidth approaching plan quotas

---

## 4. Maintenance & Deployment Checklist

1. **Migrations**: Apply additive SQL files in `supabase/migrations/` in numeric order (`001_...`, `002_...`). Never run destructive `DROP`/`TRUNCATE` on production.
2. **Environment Variables**: Configure all keys documented in `.env.example` in Vercel Project Settings -> Environment Variables.
3. **Dependency Updates**: Run `npm outdated`, test updates locally with `npm run lint`, `npm run build`, and `npm run test:all` before pushing to `main`.

---

## 5. Annual Maintenance Contract (AMC) Scope — ₹4,997 / Year

### Included in ₹4,997 / Year AMC
- Routine uptime & health monitoring checks (`/api/health`)
- Bug fixes for existing implemented customer & admin workflows
- Security patch & dependency maintenance updates (within current Next.js/Supabase stack)
- Backup verification & restoration assistance for existing schema
- Minor copy/configuration adjustments and environment key rotation support

### Excluded (Quoted Separately)
- New features, new pages, or major UI/UX redesigns
- Additional third-party API integrations beyond configured OTP/Payment/Storage adapters
- Increased infrastructure consumption (database storage, file storage, bandwidth overages)
- Third-party subscription fees (Vercel, Supabase, Razorpay transaction fees, SMS/Email OTP credits, domain renewals)
