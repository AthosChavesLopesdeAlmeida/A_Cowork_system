FROM node:24-slim AS base
WORKDIR /app

# 1) Dependências (camada em cache, só muda se os package.json mudarem)
FROM base AS deps
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/db/package.json packages/db/
COPY packages/shared/package.json packages/shared/
RUN npm ci

# 2) Build: pacotes internos primeiro, depois a API
FROM deps AS build
COPY tsconfig.base.json ./
COPY packages ./packages
COPY apps/api ./apps/api
RUN npm run build -w @cowork/db \
 && npm run build -w @cowork/shared \
 && npm run build -w @cowork/api

# 3) Imagem final: só dependências de produção + código compilado
FROM base AS runner
ENV NODE_ENV=production
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/db/package.json packages/db/
COPY packages/shared/package.json packages/shared/
RUN npm ci --omit=dev -w @cowork/api

COPY --from=build /app/packages/db/dist ./packages/db/dist
COPY --from=build /app/packages/shared/dist ./packages/shared/dist
COPY --from=build /app/apps/api/dist ./apps/api/dist

USER node
EXPOSE 3001
CMD ["node", "apps/api/dist/main.js"]