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

## Screens and engine routes

| Route | Engine calls |
| --- | --- |
| `/sign-in`, `/verify` | `POST /portal/login`, `POST /portal/register`, `GET /portal/verify` |
| `/onboarding` | `GET /portal/me` (redirects to `/overview` once active) |
| `/verification` | `POST /portal/kyb` with the NGN jurisdiction fields |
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
- **KYB status:** there is no way to read a submitted KYB case back. After a reload, a pending tenant sees the form again.
- **Fees:** the engine has no fee setting, so a fee shows only where a settlement's payable amount is below its fiat value.
