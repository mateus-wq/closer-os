# =====================================================
# Closer.OS — imagem de produção (deploy via NOAAI Center)
# Next.js standalone. Requer output:"standalone" no next.config.
# =====================================================

FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
# npm install (não ci): tolera lockfile gerado em outra plataforma e resolve
# as deps nativas certas pra Alpine/Linux no momento do build.
RUN npm install --no-audit --no-fund

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# NEXT_PUBLIC_* são inlinadas no bundle client em BUILD — precisam existir aqui.
# A plataforma passa esses valores como build args (do .env do projeto).
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ENV NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=$NEXT_PUBLIC_SUPABASE_ANON_KEY
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
RUN addgroup -g 1001 -S nodejs && adduser -S nextjs -u 1001
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
