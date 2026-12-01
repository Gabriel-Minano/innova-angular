FROM node:24-bookworm-slim AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY angular.json tsconfig*.json .postcssrc.json ./
COPY public/ ./public/
COPY src/ ./src/
RUN npm run build

FROM nginx:stable-alpine
ENV PORT=10000
EXPOSE 10000

COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist/innova-angular/browser/ /usr/share/nginx/html/
