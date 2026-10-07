# ---------- Stage 1: Builder ----------
FROM node:20-alpine AS builder
WORKDIR /app

# Prevent Prisma from running postinstall scripts during npm install
ENV PRISMA_SKIP_POSTINSTALL_GENERATE=true
ENV DATABASE_URL="postgresql://placeholder:placeholder@localhost:5432/db"

# Install ALL dependencies (including dev)
COPY package*.json ./
RUN npm install

# Copy backend source code
COPY . .

# Generate Prisma client
RUN npx prisma generate


# Build your JS app (if you have a build step)



# ---------- Stage 2: Production ----------
FROM node:20-alpine AS production
WORKDIR /app

# Copy only package.json files
COPY package*.json ./

# Install ONLY production dependencies
RUN npm install --omit=dev

COPY --from=builder /app/src ./src
# Copy compiled JS output
COPY --from=builder /app/prisma ./prisma

# Copy Prisma client + engines
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

# Copy Prisma schema
COPY --from=builder /app/node_modules/prisma ./node_modules/prisma

# Start the backend
CMD ["sh" , "-c" , "npx prisma migrate deploy && node app/backend/src/server.js"]
