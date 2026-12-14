# Straw — Product & Site Reference

The durable reference for the Straw marketing site: positioning, page structure, and content rules. Follow it when editing copy or pages. (An earlier version described "WorkforceOS"; that product framing is retired. Legal pages alone keep the WorkforceOS entity wording until the real entity is confirmed.)

## Positioning

Straw is **your AI assistant manager for the whole operation**. It helps coordinate staffing, communication, inventory, forecasting, and daily tasks, with operating rules and approvals the customer controls.

- Hero: "Your AI assistant manager. For the whole operation."
- Supporting copy: "Straw helps coordinate staffing, communication, inventory, forecasting, and daily tasks—with operating rules and approvals you control."
- Audience: restaurants & cafés, catering & events, campus departments & recreation.
- Production URL: `https://strawapp.vercel.app`. Contact: `strawapp.ai@gmail.com` (Gmail receives requests and handles replies).

## Conversion

One call to action everywhere: **"Request a demo"** → `/demo`, with a secondary "Email us" link (`strawapp.ai@gmail.com`).

- The process is: tell us about your operation; we email you to arrange a walkthrough. Submitting the form is a request, not a booking. Only offer "Schedule a meeting" when a real scheduling link is configured (`DEMO_BOOKING_URL`); never show a calendar button or empty calendar area without one.
- Required fields: name, email, organization, organization type, contact consent. Optional: workflow description, team size, current tools.
- Success is shown only after the sales notification is accepted by the email provider. A failed confirmation to the prospect is logged and does not undo the request.
- Automated email must use a sender verified with the provider, never the Gmail address. If delivery is not configured, `/demo` shows "Email us for a demo" instead of the form.

## Homepage order (`BusinessHomepage.tsx`)

1. Hero (Request a demo / See how Straw works)
2. Industries (`#industries`): restaurants, catering, campus, each with one operational benefit and a link
3. Interactive product example (`#product`): the explorer, opening on coverage coordination; all five tabs (Scheduling, Communication, Inventory, Forecasting, Tasks) stay available
4. Customer evidence (`#proof`): the three named customers, compact, with customer-reported results only where they exist
5. Operating rules and control (`#rules`): remember an instruction, confirm it, approval boundaries
6. Getting started (`#getting-started`): one built-in-tools/existing-systems/both statement, then setup steps
7. FAQ (`#faq`): compatibility, setup, employee access, approvals, supported text workflows
8. Final demo CTA with the email alternative

Navigation: Industries, Product, Getting started, About, Contact us, plus "Request a demo". "How it works" was renamed "Getting started".

## Industry pages (`/industries/{restaurants,catering,campus}`)

Driven by `src/lib/straw-content.ts`. Each leads with its own benefit and first example:

| Page | Opening benefit | First example |
| --- | --- | --- |
| Restaurants | Keep the floor staffed, stocked, and on task | Coverage coordination |
| Catering | Coordinate crews when event plans change | Event scheduling (event sample) |
| Campus | Schedule student teams around availability and qualifications | Scheduling |

Every page: problem and benefit in the first screen, the full explorer, examples labeled sample data, a short setup note, and a closing demo CTA with the email alternative. Each page shows its customer: Mylapore (restaurants, no result), Olive & Vine (catering), UC Davis Rec Sports (campus).

## Content rules

- Named customers (approved by the owner): Olive & Vine (catering) reports saving 10–15 operations hours weekly; UC Davis Rec Sports schedules hundreds of employees (scheduling scale, not active software users); Mylapore, a South Indian restaurant chain, is listed with no result. Never add metrics for Mylapore or invent results. Mark results customer-reported.
- Do not add pricing tables, customer logos, testimonials, timelines, named integrations, or fabricated metrics without verified information.
- Avoid absolute claims (for example, "everything works through text"). Describe supported workflows.
- The About page keeps the founders' names and story. No headshot slots, invented roles, or titles.
- Examples show sample data and say so. Straw prepares; the manager approves; automation runs only where configured.
- No "coming soon", placeholder buttons, empty containers, or links to sections that do not exist.

## Visual identity

Unchanged: warm paper background, sage/green accent, charcoal sections, Fraunces display type, Plus Jakarta Sans body, JetBrains Mono labels, and the existing photography. Tokens live in `src/app/globals.css` (`--straw-*`) and `src/components/site/straw-home.css`.
