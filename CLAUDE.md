# Equals Application Portal

## Stack
- Next.js 14 (App Router, TypeScript, Tailwind CSS)
- Supabase (magic link auth)
- HubSpot API (Professional plan)
- Vitest + React Testing Library

## Dev commands
- `npm run dev` — start dev server on localhost:3000
- `npm run build` — production build
- `npm run test` — run tests in watch mode
- `npm run test:run` — run tests once (CI)

## Key directories
- `app/` — Next.js App Router pages and API routes
- `components/` — React components
- `lib/` — shared utilities, API clients, types
- `public/assets/` — brand fonts, logos, SVGs

## Import alias
`@/*` maps to the project root. Examples:
- `@/lib/types` → `portal/lib/types.ts`
- `@/components/auth/SignUpForm` → `portal/components/auth/SignUpForm.tsx`
- `@/app/api/signup/route` → `portal/app/api/signup/route.ts`

Both `tsconfig.json` and `vitest.config.ts` use the same root-based alias. Do not add a src/ directory without updating both configs.

## Skills
- Apply stop-slop writing rules from ~/.claude/skills/stop-slop/SKILL.md for all written content
