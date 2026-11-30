FROM node:22-bookworm-slim AS base
WORKDIR /app
RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 make g++ openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

FROM base AS builder
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ENV DATABASE_URL="file:/data/yarn.db"
RUN npx prisma generate --config prisma7.config.ts
RUN npm run build

FROM base AS runner
ENV NODE_ENV=production
ENV PORT=8000
ENV DATABASE_URL="file:/data/yarn.db"
ENV UPLOAD_DIR="/uploads"
ENV ATTACH_DIR="/attachments"
COPY --from=builder /app ./
RUN mkdir -p /data /uploads /attachments \
    && sed -i 's/\r$//' docker-entrypoint.sh \
    && chmod +x docker-entrypoint.sh

EXPOSE 8000
ENTRYPOINT ["./docker-entrypoint.sh"]
