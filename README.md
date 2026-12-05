# PMR SERVICE Website

Marketing website for PMR SERVICE, built with Next.js (App Router), TypeScript and Tailwind CSS v4.
It is a standalone project and does not touch the existing PMR SERVICE app.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start   # production build
```

## Edit content: `src/config/site.ts`

Everything you are likely to change lives in one file:

- `registrationUrls`: sign-up links for **Retailer**, **Distributor**, **Super Distributor**, plus the partner login link. These are placeholders: replace them with the real URLs from the PMR SERVICE app.
- `plans`: plan names, prices, features and the highlighted plan (placeholder prices).
- `site.contact` and `site.social`: phone, WhatsApp, email, address, hours, social links (placeholders).
- `stats`, `testimonials`, `faqs`: placeholder figures and sample testimonials. Replace with real data before going live.

## Logo

The logo is temporary and text-based (`src/components/Logo.tsx`). To use the real logo, put the image in `public/` and replace the markup in that component with `next/image`.

## Sections

Navbar · Hero · Services marquee · Services · About / business hub · Platform features · How it works · Stats · Registration plans · Testimonials · CTA banner · FAQ · Contact · Footer

## Deploy

Works on Vercel or any Node host (`npm run build && npm start`). The page is fully static.
