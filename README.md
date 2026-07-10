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

## What this stage tests

Docker only — no registry, no CI, no cloud infra yet. Goal: prove the
container itself behaves correctly.

- [ ] Image builds successfully with `--build-arg NEXT_PUBLIC_APP_LABEL=...`
- [ ] Image size is reasonable (multi-stage + `standalone` output should
      keep it slim vs a naive single-stage build)
- [ ] Container starts and serves the app on the mapped port
- [ ] Process runs as the non-root `nextjs` user, not root
- [ ] Two containers from the same image, run with different
      `SERVER_SECRET_MESSAGE` values, show different values on page reload
- [ ] `NEXT_PUBLIC_APP_LABEL` stays identical across both containers, and
      passing `-e NEXT_PUBLIC_APP_LABEL=...` at `docker run` has no effect
- [ ] Restarting a container (`docker start`, not `run`) keeps its
      original env vars — only a fresh `docker run` changes them
- [ ] Building the image twice with identical build args produces an
      identical inlined `NEXT_PUBLIC_APP_LABEL` value

## Docker

### Files added at this stage

| File | Purpose |
|---|---|
| `Dockerfile` | Multi-stage build: deps → builder → runner. Produces the runtime image. |
| `.dockerignore` | Excludes `node_modules`, `.git`, `.next`, env files from the build context. |
| `public/robots.txt` | Minimal placeholder so `public/` exists — required by the Dockerfile's `COPY --from=builder /app/public ./public` step. |

Build:

```bash
docker build --build-arg NEXT_PUBLIC_APP_LABEL="release-1.0" -t nextjs-app-router-poc .
```

Run two containers with different runtime secrets:

```bash
docker run --rm -p 3000:3000 -e SERVER_SECRET_MESSAGE="secret-A" nextjs-app-router-poc
docker run --rm -p 3001:3000 -e SERVER_SECRET_MESSAGE="secret-B" nextjs-app-router-poc
```

Open http://localhost:3000 and http://localhost:3001 — `SERVER_SECRET_MESSAGE`
differs between them, `NEXT_PUBLIC_APP_LABEL` stays `release-1.0` in both,
proving it's frozen at build time regardless of what's passed at `docker run`.

Try overriding it anyway to confirm it has no effect:

```bash
docker run --rm -p 3002:3000 -e NEXT_PUBLIC_APP_LABEL="attempted-override" nextjs-app-router-poc
```

### Verify the container runs as a non-root user

Run detached (`-d`) so the terminal isn't attached to the container's
main process — if you run it in the foreground instead, hitting
`Ctrl+C` to get your prompt back will stop the container, not just
detach from it, and any `docker exec` after that will fail because the
container is already gone.

```bash
docker run -d --name poc-test -p 3000:3000 \
  -e SERVER_SECRET_MESSAGE="secret-A" \
  nextjs-app-router-poc

docker ps                      # confirm it's running
docker exec poc-test whoami    # should print: nextjs

docker stop poc-test
docker rm poc-test
```

## Node version

Pinned to `node:24-alpine` (floating tag — resolves to the latest 24.x
patch at build time). See `build-strategy.md` for the npm@11 caveat and
how to pin an exact patch version if needed.

Deployment (Terraform/Azure) is handled separately (not part of this repo yet).
