# Equals Application Portal

A candidate-facing web app at [portal.equals.nl](https://portal.equals.nl). Candidates create
an account, submit their programme application through an embedded HubSpot form, take a Dutch
language intake exam where relevant, book screening and intake calls, and track their status.
Staff keep working entirely inside HubSpot — there is no admin interface.

Full architecture, known issues, and operational notes live in `CLAUDE.md`.

## Stack

Next.js 14 (App Router, TypeScript), Tailwind CSS, Supabase (auth only), HubSpot (all
application data). No sync layer — everything reads live from HubSpot on each request.

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in real values — see CLAUDE.md
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Commands

- `npm run dev` — start the dev server
- `npm run build` — production build
- `npm run test` — run tests in watch mode
- `npm run test:run` — run tests once (CI)
