import app from "./app.js";
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error("JWT_SECRET deve conter ao menos 32 caracteres.");
if (process.env.NODE_ENV === "production" && !process.env.CORS_ORIGIN) throw new Error("CORS_ORIGIN deve ser configurada em produção.");
app.listen(process.env.PORT || 3333, () => console.log("API online"));
