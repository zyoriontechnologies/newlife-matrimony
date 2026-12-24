# NewLife Matrimony — Backend API Documentation

All API routes live under `src/app/api/` (served under `/index/api/...` when `basePath: "/index"` is active).

## 1. Customer Authentication
- `POST /api/auth/register` — Register a new customer account. Enforces minimum legal age (21+ Male, 18+ Female) and **atomic 100-customer capacity limit** (returns `409 Conflict` when 100 active customers exist).
- `POST /api/auth/login` — Email/Phone + Password login. Rate-limited (20 attempts / 15 min per IP). Sets HTTP-only `newlife_session` cookie.
- `POST /api/auth/otp/send` — Sends 6-digit OTP via configured Email/SMS provider. Enforces 60-second resend cooldown and rate limit (10 / 15 min).
- `POST /api/auth/otp/verify` — Verifies 6-digit OTP (5-min TTL, max 5 attempts) and issues `newlife_session`.
- `POST /api/auth/logout` — Clears customer session cookie.
- `GET /api/auth/me` — Returns authenticated customer profile, remaining contact credits, and active subscriptions.

## 2. Profiles, Discovery & Contact Unlocks
- `GET /api/profiles` — Opposite-gender profile discovery with filters (`region`, `marital_status`, `religion`, `caste`, `subcaste`, `minAge`, `maxAge`, `search`). Strips contact fields unless an active 30-day unlock exists.
- `GET /api/profiles/[id]` — Single profile view (enforces opposite-gender access rule and 30-day contact visibility).
- `PUT /api/profiles/me` — Update own profile details.
- `POST /api/upload` — Upload profile photograph (max 5 MB, image MIME validated).
- `GET /api/unlocks` & `POST /api/unlocks` — List active 30-day unlocks or unlock a profile using 1 subscription credit.

## 3. Engagement & Support
- `GET /api/interests`, `POST /api/interests`, `PATCH /api/interests/[id]` — Send and respond (`accepted` / `declined`) to opposite-gender profile interests.
- `GET /api/shortlists`, `POST /api/shortlists` — Toggle and list shortlisted profiles.
- `GET /api/messages`, `POST /api/messages` — List conversations, fetch messages, and send sanitized messages.
- `GET /api/reports` (notifications) & `POST /api/reports` — Fetch notifications and submit profile reports.

## 4. Payments
- `POST /api/payments/create-order` — Creates a payment order for `silver` (₹20), `gold` (₹100), `diamond` (₹200), or `platinum` (₹500).
- `POST /api/payments/verify` — Verifies HMAC signature and activates 30-day Silver contact unlock or credit pack subscription.

## 5. Single-Administrator APIs (Isolated `newlife_admin_session`)
- `POST /api/admin/auth/login` — Authenticates against single `ADMIN_EMAIL` + `ADMIN_PASSWORD_HASH` (rate-limited: 5 attempts / 15 min).
- `POST /api/admin/auth/logout` & `GET /api/admin/auth/me` — Admin session management.
- `GET /api/admin/dashboard` — Returns accurate customer capacity (`current`, `max: 100`, `remaining`, `isFull`), pending approvals, verifications, open reports, and total revenue.
- `GET /api/admin/members` — Paginated customer directory (`page`, `limit`).
- `POST /api/admin/approvals` — Approve, reject, or suspend a customer profile (writes to `audit_logs`).
- `GET /api/admin/payments` — Lists all subscriptions and payments.
