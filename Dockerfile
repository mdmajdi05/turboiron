# syntax=docker/dockerfile:1.7
FROM node:22-alpine AS base
WORKDIR /app

FROM base AS dependencies
COPY package.json ./
RUN npm install --no-audit --no-fund

FROM base AS builder
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=dependencies /app/node_modules ./node_modules
COPY . .
RUN npm run data:build && npm run data:validate && npm run faq:check
RUN npm run build

FROM node:22-alpine AS runner
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /app
RUN addgroup -S -g 1001 nodegroup && adduser -S -u 1001 -G nodegroup nextjs
COPY --from=builder --chown=nextjs:nodegroup /app/public ./public
COPY --from=builder --chown=nextjs:nodegroup /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodegroup /app/.next/static ./.next/static
# Server-only original JSON and private search index are required at runtime.
COPY --from=builder --chown=nextjs:nodegroup /app/data ./data
USER nextjs
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
