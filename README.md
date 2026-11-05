# 2settle tenant portal

Dashboard for businesses that collect crypto payments through 2settle and settle to a bank account. It talks to [payment-engine-v2](../payment-engine-v2)'s tenant self-service API (`/v2/portal/*`).

## Run it

```bash
pnpm install
cp .env.example .env.local   # then edit
pnpm dev
```

## Environment variables

| Variable | Required | Default | What it is |
| --- | --- | --- | --- |
| `ENGINE_URL` | No | `https://api.2settle.io/v2` | Live engine base URL, including `/v2`. Local engine: `http://localhost:3700/v2` |
| `ENGINE_SANDBOX_URL` | No | unset | Sandbox engine base URL. Unset hides sandbox: the Live/Sandbox switch is disabled |
| `PORTAL_URL` | In production | from the request | This dashboard's origin, sent to the engine as `portal_url` so sign-in links point here. Must be on the engine's `PORTAL_ALLOWED_ORIGINS` |

Both are read on the server only. Set them at build time as well as at run time, because the sign-in page is prerendered and bakes in whether sandbox is available.

### Engine-side settings

On sign-in and register the dashboard sends its own address as `portal_url`, and the engine emails `{portal_url}/verify?token=…`. The engine only accepts origins listed in its `PORTAL_ALLOWED_ORIGINS`, so add this dashboard's origin there (for example `http://localhost:3000` locally, `https://portal.2settle.io` in production). The token is only spent when the person presses **Continue**, so mail scanners that open links don't use it up.

The engine also needs an email provider (`NOTIFICATION_EMAIL_*`), or no sign-in link is sent.

## How auth works

1. `/sign-in` posts to the engine's `/portal/login` or `/portal/register` from a Server Action.
2. The emailed link opens `/verify`. **Continue** calls `/portal/verify` and stores the returned session token in an httpOnly cookie, one per environment (`2s_token_live`, `2s_token_sandbox`).
3. Every engine call runs on the server with `Authorization: Bearer <token>`. The token never reaches the browser. A 401 sends the user back to sign-in.

Sessions last 12 hours, the engine's `PortalSessionTTL`.

### Admin

2settle staff sign in at `/admin/sign-in` with the engine's admin email and password (`POST /admin/login`). The admin token goes in its own httpOnly, `sameSite=strict` cookie (`2s_admin_token_live` / `2s_admin_token_sandbox`), separate from tenant sessions. `proxy.ts` sends anyone without one back to the admin sign-in. Admin accounts are created on the engine with `cmd/adminctl`.

## KYB verification

With `YOUVERIFY_ENABLED=true` on the engine, each submission is checked against Youverify: the CAC registration number (company must exist and be active), the business TIN (must exist and belong to the same RC number), and the director's BVN (must exist, and the name on record is compared with the director given).

Youverify never decides on its own. Every submission goes to `/admin/verification` with the findings attached, labelled **passed**, **needs a closer look** (for example a name mismatch), or **failed: verify manually**. Failed covers a record not found, an inactive company, a TIN for another company, and Youverify being unreachable or erroring. An admin approves, which activates the business, or rejects with a note. Approving a case whose checks failed, or that was never checked, needs a note saying how the admin verified it by hand. The business only ever sees "under review", "approved" or a generic "could not verify", never the lookup result.

Without Youverify, every submission goes to the admin queue unchecked, and the queue says so. In `SANDBOX_MODE`, submissions are auto-approved and no vendor is called. The engine stores only the BVN's last four digits. It allows one open case per business and three submissions in 24 hours.

## Screens and engine routes

| Route | Engine calls |
| --- | --- |
| `/sign-in`, `/verify` | `POST /portal/login`, `POST /portal/register`, `GET /portal/verify` |
| `/onboarding` | `GET /portal/me` (redirects to `/overview` once active) |
| `/verification` | `GET /portal/kyb`, `POST /portal/kyb` with the NGN jurisdiction fields |
| `/admin/sign-in` | `POST /admin/login` |
| `/admin/corridors` | `GET /admin/corridors` (with each corridor's providers), `PATCH /admin/corridors/{id}` to switch on/off |
| `/admin/corridors/new` | `GET /admin/providers`, `GET /admin/crypto` (asset and network dropdowns), `GET /admin/payout-currencies` (currency dropdown: currencies with KYB requirements), `POST /admin/corridors` |
| `/admin/crypto` | `GET /admin/crypto`; `POST`/`PATCH`/`DELETE /admin/crypto/networks[/{code}]` and `/admin/crypto/assets[/{code}]` |
| `/admin/corridors/[id]` | `GET /admin/corridors/{id}`, `GET /admin/providers`, `PATCH /admin/corridors/{id}`, `PUT /admin/corridors/{id}/providers`, `DELETE /admin/corridors/{id}` (only if it has never carried a payment) |
| `/admin/verification` | `GET /admin/compliance/holds?case_type=kyb`, `GET /admin/tenants/{id}`, `POST /admin/compliance/holds/{id}/resolve` |
| `/overview` | `GET /portal/sessions`, `/portal/settlements`, `/portal/notifications`, `/portal/balance` |
| `/payments`, `/payments/[id]` | `GET /portal/sessions`, `GET /portal/sessions/{id}`, `GET /portal/settlements` |
| `/settlements` | `GET /portal/settlements` |
| `/balance` | `GET /portal/balance?fiat_currency=…` |
| `/corridors` | `GET /portal/corridors`, `POST /portal/corridors/{id}` |
| `/api-keys` | `GET/POST /portal/api-keys`, `POST /portal/api-keys/{id}/revoke` |
| `/webhooks` | `GET /portal/me`, `PUT /portal/webhook`, `GET /portal/notifications` |

## What the engine does not provide yet

- **Payment history:** sessions carry only their current status and `created_at`, so the payment timeline shows progress without per-step times.
- **Overview stats:** there is no stats endpoint. Totals are computed from the full session and settlement lists, bucketed by `created_at` in Africa/Lagos time.
- **Paging:** `/portal/sessions` and `/portal/settlements` return everything, so lists are filtered and paged in the browser.
- **Fees:** the engine has no fee setting, so a fee shows only where a settlement's payable amount is below its fiat value.
