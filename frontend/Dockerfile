FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./

COPY . .

RUN npm ci

RUN npm run build

FROM nginx

COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=30s --start-period=5s --retries=3 CMD wget --no-verbose --tries=1 --spider http://localhost || exit 1

CMD [ "nginx" , "-g" , "daemon off;" ]