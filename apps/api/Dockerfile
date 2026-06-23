FROM node:22-alpine AS base
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9.15.9 --activate

FROM base AS build
COPY . .
RUN pnpm install --frozen-lockfile
RUN pnpm --filter @cryptonext/contracts build
RUN pnpm --filter @cryptonext/api build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app ./
EXPOSE 3001
CMD ["/bin/sh", "-c", "node apps/api/dist/infrastructure/db/migrate.js && node apps/api/dist/presentation/server.js"]
