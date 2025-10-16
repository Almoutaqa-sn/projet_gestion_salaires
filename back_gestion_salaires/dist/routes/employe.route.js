import { Router } from "express";
import { EmployeController } from "../controllers/EmployeController.js";
import { authenticate, authorize } from "../middlewares/authMiddleware.js";
const router = Router();
const controller = new EmployeController();
console.log("Setting up employe routes...");
router.use(authenticate);
console.log("Authentication middleware applied to employe routes");
console.log("Registering employe routes...");
router.get("/", authorize(['ADMIN', 'CAISSIER', 'SUPER_ADMIN']), controller.getAll.bind(controller));
router.get("/search", authorize(['ADMIN', 'CAISSIER', 'SUPER_ADMIN']), controller.search.bind(controller));
router.get("/unpaid", authorize(['ADMIN', 'CAISSIER', 'SUPER_ADMIN']), controller.getUnpaid.bind(controller));
console.log(" GET /employes route registered");
router.get("/:id", authorize(['ADMIN', 'CAISSIER', 'SUPER_ADMIN']), controller.getOne.bind(controller));
router.post("/", authorize(['ADMIN', 'SUPER_ADMIN']), controller.create.bind(controller));
router.put("/:id", authorize(['ADMIN', 'SUPER_ADMIN']), controller.update.bind(controller));
router.delete("/:id", authorize(['ADMIN', 'SUPER_ADMIN']), controller.delete.bind(controller));
export default router;
//# sourceMappingURL=employe.route.js.map