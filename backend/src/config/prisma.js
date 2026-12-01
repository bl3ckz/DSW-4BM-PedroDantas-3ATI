import "dotenv/config";
import { readFileSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";

const databaseUrl = process.env.DATABASE_URL;
const caCertPath = process.env.DATABASE_CA_CERT_PATH;
if (!databaseUrl) throw new Error("DATABASE_URL deve ser configurada.");
if (!caCertPath) throw new Error("DATABASE_CA_CERT_PATH deve apontar para o certificado CA do PostgreSQL.");

const adapter = new PrismaPg({
	connectionString: databaseUrl,
	ssl: { ca: readFileSync(caCertPath, "utf8"), rejectUnauthorized: true },
});
export const prisma = new PrismaClient({ adapter });
