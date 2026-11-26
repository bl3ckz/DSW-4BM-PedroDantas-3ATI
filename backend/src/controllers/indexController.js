import * as auth from "../services/authService.js";
import * as catalog from "../services/catalogService.js";
import * as loans from "../services/loanService.js";
import * as validate from "../validators/index.js";
import { HttpError } from "../utils/httpError.js";

const respond = (handler, status = 200) => async (req, res, next) => {
  try { res.status(status).json({ success: true, data: await handler(req) }); }
  catch (error) { next(error); }
};

export const register = respond((req) => auth.register(validate.credentials(req.body, true)), 201);
export const login = respond((req) => auth.login(validate.credentials(req.body)));
export const currentUser = respond((req) => auth.me(req.user.id));
export const listBooks = respond((req) => catalog.listBooks({
  search: typeof req.query.search === "string" ? req.query.search.trim() : "",
  category: typeof req.query.category === "string" && req.query.category.trim() ? req.query.category.trim() : undefined,
}));
export const getBook = respond((req) => catalog.getBook(validate.id(req.params.id)));
export const createBook = respond((req) => catalog.createBook(validate.book(req.body)), 201);
export const updateBook = respond((req) => catalog.updateBook(validate.id(req.params.id), validate.book(req.body, true)));
export const deleteBook = respond((req) => catalog.deleteBook(validate.id(req.params.id)));
export const listLoans = respond((req) => loans.list(req.user));
export const getLoan = respond((req) => loans.getOne(validate.id(req.params.id), req.user));
export const createLoan = respond((req) => loans.create(validate.loan(req.body), req.user), 201);
export const returnLoan = respond((req) => loans.giveBack(validate.id(req.params.id), req.user));
