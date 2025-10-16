import { Router } from "express";
import { PaiementController } from "../controllers/PaiementController.js";
import { authenticate, authorize } from "../middlewares/authMiddleware.js";
const router = Router();
router.use(authenticate);
router.get("/", authorize(['ADMIN', 'CAISSIER']), PaiementController.getAll);
router.get("/:id", authorize(['ADMIN', 'CAISSIER']), PaiementController.getById);
router.get("/employe/:employeId", authorize(['ADMIN', 'CAISSIER']), PaiementController.getByEmployeId);
router.get("/stats/monthly", authorize(['ADMIN']), PaiementController.getMonthlyStats);
router.post("/", authorize(['CAISSIER']), PaiementController.create);
router.post("/calculate", authorize(['CAISSIER']), PaiementController.createWithCalculatedSalary);
export default router;
//# sourceMappingURL=paiement.routes.js.map