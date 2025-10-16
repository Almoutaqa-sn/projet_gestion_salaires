import { Router } from "express";
import { PayrollCycleController } from "../controllers/PayrollCycleController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
const router = Router();
// Appliquer le middleware d'authentification à toutes les routes
router.use(authenticate);
// Routes pour les cycles de paie
router.get("/", PayrollCycleController.getAll);
router.get("/active", PayrollCycleController.getActiveCycles);
router.post("/", PayrollCycleController.create);
router.get("/:id", PayrollCycleController.getById);
router.put("/:id", PayrollCycleController.update);
router.delete("/:id", PayrollCycleController.delete);
// Routes spécifiques aux cycles
router.post("/:id/calculate", PayrollCycleController.calculateCycle);
router.post("/:id/approve", PayrollCycleController.approveCycle);
router.post("/:id/process", PayrollCycleController.processCycle);
router.post("/:id/cancel", PayrollCycleController.cancelCycle);
router.get("/:id/stats", PayrollCycleController.getCycleStats);
export default router;
//# sourceMappingURL=payroll.routes.js.map