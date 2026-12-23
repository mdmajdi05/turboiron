# syntax=docker/dockerfile:1.7

FROM node:22-alpine AS base
WORKDIR /app
RUN apk add --no-cache libc6-compat

FROM base AS dependencies
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM base AS builder
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=dependencies /app/node_modules ./node_modules
COPY . .
RUN npm run data:build && npm run data:validate && npm run faq:check
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME="0.0.0.0"
ENV PORT=3000

RUN addgroup -S -g 1001 nodegroup && adduser -S -u 1001 -G nodegroup nextjs

# Runtime data is read from data/ by src/lib/data.ts.
COPY --from=builder --chown=nextjs:nodegroup /app/data ./data
COPY --from=builder --chown=nextjs:nodegroup /app/public ./public
COPY --from=builder --chown=nextjs:nodegroup /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodegroup /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
