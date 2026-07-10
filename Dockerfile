# syntax=docker/dockerfile:1

# ---- deps: install dependencies only, cached separately from source ----
FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

# ---- builder: run `next build` ----
FROM node:24-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# NEXT_PUBLIC_* vars must exist at BUILD time to be inlined into the
# bundle. Accepted as a build ARG and promoted to ENV just for this stage.
#
# SERVER_SECRET_MESSAGE is deliberately NOT declared here - it must stay
# absent so it's proven to only ever come from `docker run`.
ARG NEXT_PUBLIC_APP_LABEL="unset-at-build"
ENV NEXT_PUBLIC_APP_LABEL=$NEXT_PUBLIC_APP_LABEL

RUN npm run build

# ---- runner: minimal production image ----
FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

ENV PORT=3000
ENV HOSTNAME=0.0.0.0
EXPOSE 3000

# SERVER_SECRET_MESSAGE is intentionally not set anywhere in this image.
# Supply it at `docker run -e SERVER_SECRET_MESSAGE=...`.
CMD ["node", "server.js"]
