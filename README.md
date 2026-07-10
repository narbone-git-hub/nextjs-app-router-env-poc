# nextjs-env-poc

A minimal Next.js (App Router) app used to demonstrate how build-time
(`NEXT_PUBLIC_*`) vs runtime (server-only) environment variables behave
differently.

- `app/page.tsx` — Server Component, forced dynamic (`export const dynamic
  = 'force-dynamic'`), reads `SERVER_SECRET_MESSAGE` live from
  `process.env` on every request.
- `app/components/PublicVarBadge.tsx` — Client Component, reads
  `NEXT_PUBLIC_APP_LABEL`, which gets inlined into the JS bundle at build
  time.

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in values
npm run dev
```

Open http://localhost:3000.

## Build

```bash
npm run build
npm start
```

Containerization and deployment are handled separately (not part of this repo yet).
