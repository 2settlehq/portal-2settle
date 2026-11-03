# 2settle tenant portal

Dashboard for businesses that collect crypto payments through 2settle and settle to a bank account. Built from the 2settle tenant dashboard design export. All names and amounts are fictional demo data, and nothing calls a real API yet.

## Run it

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000. You land on sign-in. Choose **Email me a sign-in link**, then **Prototype: open the link** to go into the portal.

## Screens

| Route | Screen |
| --- | --- |
| `/sign-in` | Magic-link sign-in, account creation, link sent and link expired states |
| `/onboarding` | Overview for a business that is pending verification |
| `/verification` | Business verification form, then the under-review state |
| `/overview` | Active overview: KPIs, settled volume chart (7/14/30 days), recent payments |
| `/payments` | Payments with stage tabs and payment ID search |
| `/payments/[id]` | Payment detail: event timeline, collected and settled breakdown |
| `/settlements` | Payouts with a detail panel. `?id=st_…` preselects one |
| `/balance` | Payable balance and fee |
| `/corridors` | Turn collection routes on and off |
| `/api-keys` | Create keys (secret shown once) and revoke them |
| `/webhooks` | Endpoint URL, events, delivery log. `?id=` preselects a delivery |

The sidebar has the Live/Sandbox switch (sandbox shows a banner on every page) and a light/dark theme toggle. The theme is saved in `localStorage` and applied before first paint.

## Layout

- `app/globals.css`: design tokens for both themes, components and the mobile rules. Layout responds to the width of the app container, so tables turn into stacked cards on narrow screens.
- `app/(portal)/layout.tsx`: shared shell with the sidebar and portal state (`components/portal-context.tsx`).
- `lib/`: demo data and formatting helpers.
