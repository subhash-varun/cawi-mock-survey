# syntax=docker/dockerfile:1

FROM node:20-alpine AS build
WORKDIR /app

# Build-time configuration. Vite inlines these into the static bundle,
# so changing any of them requires rebuilding the image.
ARG VITE_LYNKSAMPLE_DEV_API_URL=https://dev-api.lynksample.com
ARG VITE_WEBSAMP_STATUS_BASE_URL=https://api.in.websamp.com/api/v1/status
ARG VITE_SAMPLE_ALLOCATION_ID=6af4b0c382af2c7854a1c734
ARG VITE_SAMPLE_RESPONDENT_UID=34983998
ARG VITE_EXTRA_ALLOWED_HOSTS=
ARG VITE_ALLOW_PROD_TRAFFIC=false

ENV VITE_LYNKSAMPLE_DEV_API_URL=$VITE_LYNKSAMPLE_DEV_API_URL \
    VITE_WEBSAMP_STATUS_BASE_URL=$VITE_WEBSAMP_STATUS_BASE_URL \
    VITE_SAMPLE_ALLOCATION_ID=$VITE_SAMPLE_ALLOCATION_ID \
    VITE_SAMPLE_RESPONDENT_UID=$VITE_SAMPLE_RESPONDENT_UID \
    VITE_EXTRA_ALLOWED_HOSTS=$VITE_EXTRA_ALLOWED_HOSTS \
    VITE_ALLOW_PROD_TRAFFIC=$VITE_ALLOW_PROD_TRAFFIC

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:1.27-alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
