import { PrismaClient } from "@prisma/client";

// Singleton pattern para Prisma Client
let prisma: PrismaClient;

declare global {
  var __prisma: PrismaClient | undefined;
}

// Crear Prisma Client sin conectar inmediatamente
function createPrismaClient() {
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

if (process.env.NODE_ENV === "production") {
  prisma = createPrismaClient();
} else {
  if (!global.__prisma) {
    global.__prisma = createPrismaClient();
  }
  prisma = global.__prisma;
}

// Intentar conectar de forma asíncrona (no bloquea el inicio)
prisma
  .$connect()
  .then(() => {
    console.log("✅ Database connection established");
  })
  .catch((error) => {
    console.error("❌ Error connecting to database:", error.message);
    console.error("💡 Make sure PostgreSQL is running and DATABASE_URL is correct");
    console.error("💡 The server will continue but database operations may fail");
  });

export default prisma;

