import jwt from "jsonwebtoken";
import { HttpError } from "../utils/httpError.js";
import { prisma } from "../config/prisma.js";
export async function authenticate(req, _res, next) {
  const h = req.headers.authorization || "";
  if (!h.startsWith("Bearer ")) return next(new HttpError(401, "Token não informado."));
  let claims;
  try {
    claims = jwt.verify(h.slice(7), process.env.JWT_SECRET);
  } catch {
    return next(new HttpError(401, "Token inválido ou expirado."));
  }
  try {
    const user = await prisma.user.findUnique({ where: { id: claims.id }, select: { id: true, name: true, email: true, role: true } });
    if (!user) return next(new HttpError(401, "A conta associada ao token não existe mais."));
    req.user = user;
    next();
  } catch (error) { next(error); }
}
export const authorize = (...roles) => (req, _res, next) =>
  roles.includes(req.user?.role) ? next() : next(new HttpError(403, "Acesso negado: permissão insuficiente."));
