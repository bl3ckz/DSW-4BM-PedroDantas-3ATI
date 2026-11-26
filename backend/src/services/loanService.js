import { prisma } from "../config/prisma.js";
import { HttpError } from "../utils/httpError.js";
const include = { user: { select: { id: true, name: true, email: true } }, bookCopy: { include: { book: true } } };
export const list = (user) => prisma.loan.findMany({ where: user.role === "ADMIN" ? {} : { userId: user.id }, include, orderBy: { loanDate: "desc" } });
export async function getOne(id, user) {
  const loan = await prisma.loan.findUnique({ where: { id }, include });
  if (!loan || (user.role !== "ADMIN" && loan.userId !== user.id)) throw new HttpError(404, "Empréstimo não encontrado.");
  return loan;
}
export async function create({ bookCopyId, userId, days = 14 }, user) {
  const targetUser = user.role === "ADMIN" && userId ? Number(userId) : user.id;
  if (user.role === "ADMIN" && userId && !(await prisma.user.findUnique({ where: { id: targetUser } })))
    throw new HttpError(404, "Usuário não encontrado.");
  return prisma.$transaction(async (tx) => {
    // Atualização condicional atômica: só uma requisição concorrente consegue mudar AVAILABLE -> LOANED.
    const { count } = await tx.bookCopy.updateMany({ where: { id: bookCopyId, status: "AVAILABLE" }, data: { status: "LOANED" } });
    if (count === 0) {
      const exists = await tx.bookCopy.findUnique({ where: { id: bookCopyId } });
      throw new HttpError(exists ? 409 : 404, exists ? "Este exemplar já está emprestado e não está disponível." : "Exemplar não encontrado.");
    }
    const dueDate = new Date(Date.now() + Number(days) * 86400000);
    return tx.loan.create({ data: { userId: targetUser, bookCopyId, dueDate }, include });
  });
}
export async function giveBack(id, user) {
  return prisma.$transaction(async (tx) => {
    const loan = await tx.loan.findUnique({ where: { id } });
    if (!loan || (user.role !== "ADMIN" && loan.userId !== user.id)) throw new HttpError(404, "Empréstimo não encontrado.");
    if (loan.status === "RETURNED") throw new HttpError(409, "Este empréstimo já foi devolvido.");
    const returnDate = new Date();
    if (returnDate < loan.loanDate) throw new HttpError(400, "A data de devolução não pode ser anterior à do empréstimo.");
    const claimed = await tx.loan.updateMany({ where: { id, status: "ACTIVE" }, data: { status: "RETURNED", returnDate } });
    if (claimed.count === 0) throw new HttpError(409, "Este empréstimo já foi devolvido.");
    await tx.bookCopy.update({ where: { id: loan.bookCopyId }, data: { status: "AVAILABLE" } });
    return tx.loan.findUnique({ where: { id }, include });
  });
}
