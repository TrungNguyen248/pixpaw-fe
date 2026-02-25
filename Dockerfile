# Stage 1: Cài đặt dependencies
FROM node:18-alpine AS deps
# Cài libc6-compat để tránh lỗi với một số thư viện native
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copy package.json và lock file
COPY package.json yarn.lock* package-lock.json* pnpm-lock.yaml* ./

# Cài đặt dependencies dựa trên loại lock file
RUN \
  if [ -f yarn.lock ]; then yarn --frozen-lockfile; \
  elif [ -f package-lock.json ]; then npm ci; \
  elif [ -f pnpm-lock.yaml ]; then yarn global add pnpm && pnpm i --frozen-lockfile; \
  else echo "Lockfile not found." && exit 1; \
  fi

# Stage 2: Build source code
FROM node:18-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Tắt telemetry của Next.js
ENV NEXT_TELEMETRY_DISABLED 1

# Lệnh build (tương ứng với script "build" trong package.json)
RUN npm run build

# Stage 3: Runner (Production)
FROM node:18-alpine AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

# Tạo user non-root để bảo mật
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy các file cần thiết từ builder
COPY --from=builder /app/public ./public

# Tự động copy thư mục .next/standalone (chỉ chứa file cần thiết để chạy)
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

# Expose port mặc định của Next.js
EXPOSE 3000

ENV PORT 3000
# Lưu ý: server.js được tạo ra bởi output: 'standalone'
CMD ["node", "server.js"]