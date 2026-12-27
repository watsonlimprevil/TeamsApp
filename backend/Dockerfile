FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./


RUN npm ci 

COPY . .

RUN npx prisma generate
RUN npx prisma migrate deploy
RUN npm prune --omit=dev

FROM node:22-alpine

WORKDIR /app

COPY --from=build /app .

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=30s --start-period=5s --retries=3 \
   CMD wget --spider -q http://localhost:3000/api  || exit 1

CMD [ "npm", "start" ,]







