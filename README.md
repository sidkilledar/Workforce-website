# Straw marketing site

A Next.js App Router marketing site for Straw, your AI assistant manager for the whole operation, for restaurants, catering, and campus teams. The customer app is external and is not part of this repo.

## Development

Install dependencies with `npm install`, configure `.env.local` using `.env.example`, and run `npm run dev`. Open the local URL printed by Next.js.

- `npm run build`: production build
- `npm run lint`: ESLint
- `npm test`: validation, form, API, navigation, content, and product-demo tests

## Routes

- `/`: homepage, composed in `src/components/site/BusinessHomepage.tsx`
- `/industries/restaurants`, `/industries/catering`, `/industries/campus`: industry pages from `src/app/industries/[industry]/page.tsx`, driven by `src/lib/straw-content.ts`
- `/about`: origin story (content in `src/lib/about-content.ts`)
- `/demo`: “Request a demo” form (required: name, email, organization, organization type, consent; optional: workflow description, team size, current tools) with a secondary “Email us” link. If email delivery is not configured, the form is replaced by an “Email us for a demo” link.
- `/legal/privacy` and `/legal/terms`: legal content
- `/sitemap.xml`, `/robots.txt`, `/opengraph-image`: generated
- Redirects (`next.config.ts`): `/product`, `/pricing`, `/industries`, and legacy `/industries/campuses`, `/industries/chains`, `/industries/other` map to current pages. They are explicit, not wildcards, so they never shadow the industry routes.

## Structure

- `src/lib/site-config.ts`: brand, navigation, CTA copy, demo form choices
- `src/lib/straw-content.ts`: shared industry records
- `src/components/site/StrawProductDemo.tsx` and `straw-demo-data.ts`: reusable product demo (app, iMessage, WhatsApp) using sample data only
- `src/app/globals.css`: Straw design tokens (`--straw-*`)

## Environment

See `.env.example`.

| Variable | Purpose |
| --- | --- |
| `GMAIL_APP_PASSWORD` (optional `GMAIL_USER`) | Demo request email delivery through Gmail SMTP as strawapp.ai@gmail.com, using a Google app password (2-Step Verification required). No domain needed; roughly 500 emails per day. Takes priority over Resend when set. |
| `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `SALES_INBOX_EMAIL` | Demo request email delivery. `RESEND_FROM_EMAIL` must be a sender verified with Resend (never the Gmail address). `SALES_INBOX_EMAIL` defaults to `strawapp.ai@gmail.com`. Without the key and sender the `/demo` page hides the form and offers direct email. |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata, sitemap, structured data. Defaults to `https://strawapp.vercel.app`. |
| `NEXT_PUBLIC_APP_URL` | Optional. HTTPS URL of the existing customer app. When set and valid, the header shows “Log in”; otherwise no login link appears. It is inlined at build time, so rebuild after changing it. |
| `DEMO_BOOKING_URL` | Optional. HTTPS link to a scheduling page. When valid, `/demo` and the form success screen show a "Schedule a meeting" button; otherwise nothing is shown. Read per request. |
| `NEXT_PUBLIC_ANALYTICS_PROVIDER` | Optional: `plausible`, `umami`, or `gtag`. |

## Content boundaries

Named customers, per the owner: Olive & Vine (catering; reports saving 10–15 operations hours weekly), UC Davis Rec Sports (schedules hundreds of employees; scheduling scale, not active software users), and Mylapore (a South Indian restaurant chain; listed as a customer with no result). Do not attach metrics to Mylapore or invent results for any customer. There are no logos, testimonials, pricing, timelines, or unverified integrations. Product examples use sample data. The About page keeps the founders' names and story with no headshot slots or invented roles. Legal pages keep the existing WorkforceOS entity wording until the actual entity is confirmed; only the contact email is updated.

Do not write absolute claims such as "everything works through text". Describe supported workflows instead.

## Demo delivery

The form posts to `/api/demo` with validation, a honeypot, rate limiting, and Resend. Resend returns provider errors in the response rather than throwing, and `src/lib/email.ts` turns both into explicit results:

- Success is shown only after the sales notification (to `strawapp.ai@gmail.com`, reply-to the prospect) is accepted by the provider. A rejection or exception returns an error and the form keeps what the visitor typed.
- The prospect confirmation is sent after that. If it fails, the request still counts as received, the failure is logged, and the visitor is not told a confirmation was sent.
- The confirmation promises an email to arrange a walkthrough. Submitting is a request, not a booked meeting. A meeting is booked only if the visitor uses the optional scheduling link (`DEMO_BOOKING_URL`).

Automated checks mock delivery and do not send email.
