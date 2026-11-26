import { Router } from "express";
import { authenticate, authorize } from "../middlewares/auth.js";
import * as controller from "../controllers/adminController.js";
const r = Router();
const admin = [authenticate, authorize("ADMIN")];
// Exemplares
r.get("/copies", ...admin, controller.listCopies);
r.get("/books/:id/copies", authenticate, controller.listBookCopies);
r.post("/books/:id/copies", ...admin, controller.createCopy);
r.put("/copies/:id", ...admin, controller.updateCopy);
r.delete("/copies/:id", ...admin, controller.deleteCopy);
// Usuários
r.get("/users", ...admin, controller.listUsers);
r.get("/users/:id", ...admin, controller.getUser);
r.put("/users/:id", ...admin, controller.updateUser);
r.delete("/users/:id", ...admin, controller.deleteUser);
// Dashboard
r.get("/dashboard/stats", ...admin, controller.dashboardStats);
export default r;
