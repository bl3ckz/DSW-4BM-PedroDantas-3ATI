import { HttpError } from "../utils/httpError.js";

const text = (value) => typeof value === "string" && value.trim();
const integer = (value) => (typeof value === "number" || (typeof value === "string" && value.trim() !== "")) && Number.isInteger(Number(value));

function rejectUnknown(body, allowed) {
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new HttpError(400, "O corpo da requisição deve ser um objeto JSON.");
  const unknown = Object.keys(body ?? {}).filter((key) => !allowed.includes(key));
  if (unknown.length) throw new HttpError(400, `Campos não permitidos: ${unknown.join(", ")}.`);
}

export function credentials(body, registration = false) {
  rejectUnknown(body, registration ? ["name", "email", "password", "confirm"] : ["email", "password"]);
  if (registration && body.confirm !== undefined && body.confirm !== body.password) throw new HttpError(400, "As senhas não coincidem.");
  return registration ? { name: body.name, email: body.email, password: body.password } : { email: body.email, password: body.password };
}

export function id(value, field = "id") {
  if (!integer(value) || Number(value) <= 0) throw new HttpError(400, `${field} inválido.`);
  return Number(value);
}

export function book(body, partial = false) {
  const allowed = ["title", "author", "isbn", "publisher", "publicationYear", "category", "description"];
  rejectUnknown(body, allowed);
  const data = Object.fromEntries(Object.entries(body ?? {}));
  if (!partial && (!text(data.title) || !text(data.author) || !text(data.category)))
    throw new HttpError(400, "title, author e category são obrigatórios.");
  for (const key of ["title", "author", "category"]) {
    if (key in data && !text(data[key])) throw new HttpError(400, `${key} deve ser informado.`);
    if (key in data) data[key] = data[key].trim();
  }
  for (const key of ["isbn", "publisher", "description"]) if (key in data) data[key] = text(data[key]) ? data[key].trim() : null;
  if ("publicationYear" in data) {
    if (data.publicationYear === "" || data.publicationYear === null) data.publicationYear = null;
    else if (!integer(data.publicationYear) || Number(data.publicationYear) < 1 || Number(data.publicationYear) > new Date().getFullYear()) throw new HttpError(400, "Ano de publicação inválido.");
    else data.publicationYear = Number(data.publicationYear);
  }
  if (partial && Object.keys(data).length === 0) throw new HttpError(400, "Informe ao menos um campo válido para atualizar.");
  return data;
}

export function copy(body) {
  rejectUnknown(body, ["inventoryCode"]);
  if (!text(body.inventoryCode)) throw new HttpError(400, "inventoryCode é obrigatório.");
  return { inventoryCode: body.inventoryCode.trim() };
}

export function user(body) {
  rejectUnknown(body, ["name", "role"]);
  const data = {};
  if ("name" in body) {
    if (!text(body.name)) throw new HttpError(400, "Nome inválido.");
    data.name = body.name.trim();
  }
  if ("role" in body) {
    if (!["ADMIN", "USER"].includes(body.role)) throw new HttpError(400, "Perfil inválido.");
    data.role = body.role;
  }
  if (!Object.keys(data).length) throw new HttpError(400, "Informe nome ou perfil para atualizar.");
  return data;
}

export function loan(body) {
  rejectUnknown(body, ["bookCopyId", "userId", "days"]);
  const bookCopyId = id(body.bookCopyId, "bookCopyId");
  const days = body.days === undefined ? 14 : Number(body.days);
  if ((body.days !== undefined && !integer(body.days)) || !Number.isInteger(days) || days < 1 || days > 60) throw new HttpError(400, "days deve ser um número inteiro entre 1 e 60.");
  const data = { bookCopyId, days };
  if (body.userId !== undefined && body.userId !== "") data.userId = id(body.userId, "userId");
  return data;
}
