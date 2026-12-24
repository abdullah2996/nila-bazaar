# ---------- Stage 1: build the React app ----------
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# ---------- Stage 2: serve the built files with nginx ----------
FROM nginx:1.27-alpine AS runtime
# PORT = port nginx listens on, API_URL = address of the backend (both can be changed when the container starts)
ENV PORT=80 \
    API_URL=http://localhost:3000

COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY 40-runtime-config.sh /docker-entrypoint.d/40-runtime-config.sh
RUN sed -i "s/\r$//" /docker-entrypoint.d/40-runtime-config.sh && chmod +x /docker-entrypoint.d/40-runtime-config.sh
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT:-80}/" > /dev/null || exit 1
