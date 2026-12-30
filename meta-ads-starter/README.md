# META ADS — Publisher Platform

A Next.js + Supabase publisher platform foundation. It includes authentication, publisher dashboards, link creation and redirect tracking, an admin withdrawal review queue, a verified-earnings ingestion endpoint, three-day settlement, and a net-$5 withdrawal rule.

> This is a functional application foundation, **not a turnkey real-money ad network**. It cannot create advertiser demand or determine genuine revenue from clicks. Real earnings require a contracted/approved ad network and a provider integration. Binance automatic payouts require a separately approved payout API adapter and credentials; the current release uses admin-reviewed/manual payout status updates and TXID recording.

## Features in this release

- Supabase email/password signup and login, with automatic profile creation.
- Publisher dashboard showing available/pending earnings, links and withdrawal history.
- Create direct links and redirect through `/r/{slug}`; records basic click telemetry.
- Admin withdrawal queue: review, approve, reject, mark paid and store transaction ID.
- Verified provider ingestion endpoint (`POST /api/provider/earnings`) protected by `PROVIDER_INGEST_SECRET`.
- Pending earnings become available after 3 days only when `validated_at` is set.
- Withdrawal requests require enough available earnings and at least $5 net after configured fees.
- Supabase RLS for publisher-owned reads; service-role key is server-only.

## Requirements

- Node.js 20+
- Supabase project
- Vercel (or another Next.js-compatible host). GitHub stores source code; GitHub Pages alone cannot run this backend.

## Setup

1. Create a Supabase project.
2. In Supabase SQL Editor, run all of `supabase/schema.sql`.
3. In Supabase Authentication settings, enable Email/Password. Configure your production Site URL and redirect URL: `https://YOUR_DOMAIN/auth/callback`.
4. Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server only; never expose it to browser)
   - `CRON_SECRET` (long random value)
   - `PROVIDER_INGEST_SECRET` (long random value)
5. Install and run:

```bash
npm install
npm run dev
```

6. Create your own publisher account through `/login`.
7. Promote the intended owner account to admin from Supabase SQL Editor, replacing the email:

```sql
update public.profiles p
set role = 'admin'
from auth.users u
where p.id = u.id and u.email = 'YOUR_ADMIN_EMAIL';
```

8. Deploy the repository to Vercel, add the same environment variables, and redeploy. Configure the cron job. Vercel Cron sends GET to `/api/cron/settle`; confirm your plan supports cron and that the `CRON_SECRET` authorization header is sent by your deployment configuration. If your host cannot set that header, use a secured scheduler that can.

## Verified earnings integration

Only a real ad/monetization provider can establish revenue. After verifying its signature and mapping the provider's publisher ID to your internal `profiles.id`, your trusted server can call:

`POST /api/provider/earnings`

Header: `Authorization: Bearer $PROVIDER_INGEST_SECRET`

JSON body:

```json
{
  "publisher_id": "SUPABASE_PROFILE_UUID",
  "source_reference": "UNIQUE_PROVIDER_TRANSACTION_ID",
  "gross_amount": 2.75,
  "verified": true
}
```

Do not expose this secret or allow untrusted clients to call the endpoint. This endpoint is a controlled ingestion interface, not an ad network integration by itself. Implement the selected provider's signature verification, reconciliation, fraud review and idempotency before use. `source_reference` is unique to prevent duplicate credits.

## Withdrawal and Binance

The application accepts TRC20 addresses and withdrawal requests. Fee settings are stored in `platform_settings` and can be adjusted by a trusted admin in SQL. The admin panel supports review and manual status/transaction-ID recording. **No Binance API transfer is sent by this release.** Before automatic payout, obtain provider/API approval, build and test a server-side payout adapter, implement signed webhooks and reconciliation, apply withdrawal limits and compliance controls, and keep API keys in server-side secrets only.

## Important production checklist

- Select a real ad provider and confirm its publisher traffic rules, payout availability and country eligibility.
- Add provider-specific signed webhook verification; do not trust a client-provided `verified: true` flag.
- Add bot/fraud detection, self-click prevention, rate limiting, abuse reporting and privacy/consent disclosures.
- Configure admin MFA, audit logs, account suspension tooling, support and dispute processes.
- Review SQL/RLS, security headers, rate limits, backups, monitoring and legal/compliance requirements before handling real funds.
- The current click log is telemetry only. A click does not automatically create earnings.

## Branding

“META ADS” here is an independent project name and is not affiliated with or endorsed by Meta Platforms, Inc. Consider choosing a distinct brand before public launch to avoid confusion or trademark issues.
