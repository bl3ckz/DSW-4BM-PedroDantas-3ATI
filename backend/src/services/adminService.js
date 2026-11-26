import { prisma } from "../config/prisma.js";
import { HttpError } from "../utils/httpError.js";

export const listCopies = () => prisma.bookCopy.findMany({ include: { book: true }, orderBy: { id: "desc" } });
export const listBookCopies = (bookId) => prisma.bookCopy.findMany({ where: { bookId }, orderBy: { id: "asc" } });

export async function createCopy(bookId, data) {
  if (!(await prisma.book.findUnique({ where: { id: bookId }, select: { id: true } }))) throw new HttpError(404, "Livro não encontrado.");
  if (await prisma.bookCopy.findUnique({ where: { inventoryCode: data.inventoryCode } })) throw new HttpError(409, "Código de inventário já existe.");
  return prisma.bookCopy.create({ data: { bookId, ...data }, include: { book: true } });
}

export const updateCopy = (id, data) => prisma.bookCopy.update({ where: { id }, data, include: { book: true } });

export async function deleteCopy(id) {
  const copy = await prisma.bookCopy.findUnique({ where: { id } });
  if (!copy) throw new HttpError(404, "Exemplar não encontrado.");
  if (copy.status === "LOANED") throw new HttpError(409, "Exemplar emprestado não pode ser excluído.");
  if (await prisma.loan.count({ where: { bookCopyId: copy.id } })) throw new HttpError(409, "Exemplar possui histórico de empréstimos.");
  return prisma.bookCopy.delete({ where: { id: copy.id } });
}

const publicUserFields = { id: true, name: true, email: true, role: true, createdAt: true };
export const listUsers = () => prisma.user.findMany({ select: publicUserFields, orderBy: { name: "asc" } });
export const getUser = (id) => prisma.user.findUnique({ where: { id }, select: publicUserFields });
export const updateUser = (id, data) => prisma.user.update({ where: { id }, data, select: publicUserFields });

export async function deleteUser(id, actingUserId) {
  if (id === actingUserId) throw new HttpError(400, "Você não pode excluir a si mesmo.");
  if (!(await prisma.user.findUnique({ where: { id }, select: { id: true } }))) throw new HttpError(404, "Usuário não encontrado.");
  if (await prisma.loan.count({ where: { userId: id } })) throw new HttpError(409, "Usuário possui histórico de empréstimos e não pode ser excluído.");
  return prisma.user.delete({ where: { id }, select: publicUserFields });
}

export async function dashboardStats() {
  const [books, copies, available, loaned, active, overdue] = await Promise.all([
    prisma.book.count(),
    prisma.bookCopy.count(),
    prisma.bookCopy.count({ where: { status: "AVAILABLE" } }),
    prisma.bookCopy.count({ where: { status: "LOANED" } }),
    prisma.loan.count({ where: { status: "ACTIVE" } }),
    prisma.loan.count({ where: { status: "ACTIVE", dueDate: { lt: new Date() } } }),
  ]);
  return { books, copies, available, loaned, activeLoans: active, overdueLoans: overdue };
}
