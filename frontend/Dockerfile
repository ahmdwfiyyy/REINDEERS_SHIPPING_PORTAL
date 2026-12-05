# Stage 1: build the Vite bundle
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
# Baked into the page at build time: shows the "Try the demo" button (see vite.config.ts)
ARG DEMO_MODE=false
COPY . .
RUN npm run typecheck && npm run build

# Stage 2: serve static files with nginx
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
