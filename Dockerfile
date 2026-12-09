FROM node:22-bookworm-slim AS client-build
WORKDIR /app
COPY client/package.json client/package-lock.json ./client/
RUN npm ci --prefix client --no-audit --no-fund
COPY client ./client
ENV VITE_API_URL=/api
RUN npm run build --prefix client

FROM node:22-bookworm-slim
ENV NODE_ENV=production
WORKDIR /app
COPY server/package.json server/package-lock.json ./server/
RUN npm ci --prefix server --omit=dev --no-audit --no-fund
COPY server/src ./server/src
COPY --from=client-build /app/client/dist ./client/dist
ENV STATIC_DIR=/app/client/dist
ENV DB_PATH=/app/server/data/reports.sqlite
CMD ["node", "server/src/index.js"]
