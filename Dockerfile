# Runtime image for the prebuilt Next.js standalone output (built on the runner).
FROM node:22-alpine AS runner
RUN apk add --no-cache libc6-compat
WORKDIR /app

RUN addgroup -S appgroup && adduser -S appuser -G appgroup

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3090
EXPOSE 3090

COPY --chown=appuser:appgroup ./.next/standalone ./
COPY --chown=appuser:appgroup ./.next/static ./.next/static
COPY --chown=appuser:appgroup ./public ./public

USER appuser

CMD ["node", "server.js"]
