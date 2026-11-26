import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma.js";
import { HttpError } from "../utils/httpError.js";
const sign = (u) => jwt.sign({ id: u.id, role: u.role }, process.env.JWT_SECRET, { expiresIn: "8h" });
const pub = ({ password, ...u }) => u;
export async function register({ name, email, password }) {
  if (typeof name !== "string" || !name.trim() || typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email.trim()) || typeof password !== "string" || password.length < 6)
    throw new HttpError(400, "Informe nome, e-mail válido e senha com ao menos 6 caracteres.");
  const normalizedEmail = email.trim().toLowerCase();
  if (await prisma.user.findUnique({ where: { email: normalizedEmail } })) throw new HttpError(409, "E-mail já cadastrado.");
  const user = await prisma.user.create({ data: { name: name.trim(), email: normalizedEmail, password: await bcrypt.hash(password, 10), role: "USER" } });
  return { user: pub(user), token: sign(user) };
}
export async function login({ email, password }) {
  if (typeof email !== "string" || typeof password !== "string") throw new HttpError(400, "Informe e-mail e senha.");
  const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
  if (!user || !(await bcrypt.compare(password || "", user.password))) throw new HttpError(401, "E-mail ou senha inválidos.");
  return { user: pub(user), token: sign(user) };
}
export const me = async (id) => {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new HttpError(404, "Usuário não encontrado.");
  return pub(user);
};
