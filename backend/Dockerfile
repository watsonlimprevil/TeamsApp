FROM node:20-alpine As builder

WORKDIR /app

COPY package*.json ./

COPY . .

RUN npm ci

RUN npm --omit=dev

FROM node:20-alpine

WORKDIR /app

COPY --from=builder /app .

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=30s --start-period=5s --retries=3 CMD curl -f http://localhost:3000/health || exit 1

CMD [ "npm" , "start" ]




