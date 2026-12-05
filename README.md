# PMR SERVICE Website

Marketing website for PMR SERVICE, built with Next.js (App Router), TypeScript and Tailwind CSS v4.
It is a standalone project and does not touch the existing PMR SERVICE app.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start   # production build
```

## Product content: `src/config/product.ts`

PMR SERVICES 2.3.4 (Windows desktop software for eSevai centres): the 10 software tool categories and the
9 platform features, exactly as approved by the owner. Add nothing that is not on the approved list.

## Edit content: `src/config/site.ts`

- `plans`: plan names and feature lists. **Prices are not set here**; they are loaded live from the partner-id API.
- `faqs`: registration FAQs, based only on the documented partner-id API behaviour.
- Contact details, social links, legal pages, statistics and testimonials are intentionally **not** shown until verified real values are supplied.

## Partner ID registration

The `#register` and `#status` sections use the existing PMR SERVICES `partner-id` Edge Function.

Configuration is public-only, through environment variables (see `.env.example` and `src/config/integration.ts`):

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_PARTNER_API_URL` | `<SUPABASE_URL>/functions/v1/partner-id` |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | public Turnstile **site** key |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | optional, public |
| `NEXT_PUBLIC_REGISTRATION_ENABLED` | `true` only after go-live approval (default off) |
| `NEXT_PUBLIC_PARTNER_LOGIN_URL` | optional real partner login page; the Login link is hidden when empty |

Never put the Turnstile **secret** key, a Supabase secret / service_role key or a database password in this project.

Code: `src/lib/partner-api.ts` (API client), `src/lib/validation.ts` (client-side checks),
`src/components/registration/*` (prices, registration form, Turnstile, status check).

## Logo

The logo is temporary and text-based (`src/components/Logo.tsx`). To use the real logo, put the image in `public/` and replace the markup in that component with `next/image`.

## Sections

Navbar · Hero · Software tools · Platform features · Partner network · Platform · How it works · Plans (live prices) · Partner ID registration · Registration status · CTA banner · FAQ · Footer

## Security headers

`next.config.ts` sets a Content-Security-Policy. It allows only this site, `https://challenges.cloudflare.com`
(Turnstile) and the origin of `NEXT_PUBLIC_PARTNER_API_URL` (API + QR images). `'unsafe-inline'` is needed because the
page is statically prerendered (no nonces). Rebuild after changing `NEXT_PUBLIC_PARTNER_API_URL`.

## Deploy

Works on Vercel or any Node host (`npm run build && npm start`). The page is fully static.
