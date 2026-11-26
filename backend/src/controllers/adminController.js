import * as admin from "../services/adminService.js";
import * as validate from "../validators/index.js";
import { HttpError } from "../utils/httpError.js";

const respond = (handler, status = 200) => async (req, res, next) => {
  try { res.status(status).json({ success: true, data: await handler(req) }); }
  catch (error) { next(error); }
};

export const listCopies = respond(() => admin.listCopies());
export const listBookCopies = respond((req) => admin.listBookCopies(validate.id(req.params.id)));
export const createCopy = respond((req) => admin.createCopy(validate.id(req.params.id), validate.copy(req.body)), 201);
export const updateCopy = respond((req) => admin.updateCopy(validate.id(req.params.id), validate.copy(req.body)));
export const deleteCopy = respond((req) => admin.deleteCopy(validate.id(req.params.id)));
export const listUsers = respond(() => admin.listUsers());
export const getUser = respond(async (req) => {
  const user = await admin.getUser(validate.id(req.params.id));
  if (!user) throw new HttpError(404, "Usuário não encontrado.");
  return user;
});
export const updateUser = respond((req) => admin.updateUser(validate.id(req.params.id), validate.user(req.body)));
export const deleteUser = respond((req) => admin.deleteUser(validate.id(req.params.id), req.user.id));
export const dashboardStats = respond(() => admin.dashboardStats());
