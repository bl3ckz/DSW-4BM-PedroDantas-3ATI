import { prisma } from "../config/prisma.js";
import { HttpError } from "../utils/httpError.js";

export function listBooks({ search = "", category } = {}) {
  return prisma.book.findMany({
    where: {
      AND: [
        { OR: [{ title: { contains: search } }, { author: { contains: search } }] },
        category ? { category } : {},
      ],
    },
    include: { copies: true },
    orderBy: { title: "asc" },
  });
}

export async function getBook(id) {
  const book = await prisma.book.findUnique({ where: { id }, include: { copies: true } });
  if (!book) throw new HttpError(404, "Livro não encontrado.");
  return book;
}

export const createBook = (data) => prisma.book.create({ data });
export const updateBook = (id, data) => prisma.book.update({ where: { id }, data });

export async function deleteBook(id) {
  if (await prisma.loan.count({ where: { bookCopy: { bookId: id } } })) {
    throw new HttpError(409, "Livro possui histórico de empréstimos e não pode ser excluído.");
  }
  return prisma.book.delete({ where: { id } });
}
