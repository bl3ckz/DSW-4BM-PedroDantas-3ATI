import "dotenv/config";
import { defineConfig, env } from "prisma/config";

const migrationUrl = new URL(env("DATABASE_URL"));
migrationUrl.searchParams.set("sslmode", "verify-full");
migrationUrl.searchParams.set("sslcert", env("DATABASE_CA_CERT_PATH"));

export default defineConfig({
	schema: "prisma/schema.prisma",
	migrations: { path: "prisma/migrations" },
	datasource: { url: migrationUrl.toString() },
});
