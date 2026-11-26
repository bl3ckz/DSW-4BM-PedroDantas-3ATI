import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client.js";
const u = new URL(process.env.DATABASE_URL);
const ssl = process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: true } : undefined;
const adapter = new PrismaMariaDb({ host: u.hostname, port: Number(u.port || 3306), user: decodeURIComponent(u.username), password: decodeURIComponent(u.password), database: decodeURIComponent(u.pathname.slice(1)), ...(ssl ? { ssl } : {}) });
export const prisma = new PrismaClient({ adapter });
