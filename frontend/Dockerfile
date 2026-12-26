FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./

RUN npm ci
COPY . .

RUN npm run build

FROM nginx:alpine

LABEL maintainer='watsons'
LABEL application="teamsapp-frontend"
COPY --from=build /app/dist /usr/share/nginx/html

HEALTHCHECK --interval=30s --timeout=30s --start-period=5s --retries=3 CMD wget --no-verbose --tries=1 spider http://localhost || exit 1

EXPOSE 80

CMD ["nginx" , "-g" , "daemon off;"]



