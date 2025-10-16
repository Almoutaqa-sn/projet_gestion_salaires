import { Router } from "express";
import { AttendanceController } from "../controllers/AttendanceController.js";
import { authenticate, authorize } from "../middlewares/authMiddleware.js";
const router = Router();
const controller = new AttendanceController();
console.log("Setting up attendance routes...");
router.use(authenticate);
console.log("Authentication middleware applied to attendance routes");
console.log("Registering attendance routes...");
router.get("/", authorize(['ADMIN', 'SUPER_ADMIN']), controller.getByEntreprise.bind(controller));
router.get("/paginated", authorize(['ADMIN', 'SUPER_ADMIN']), controller.getByEntreprisePaginated.bind(controller));
router.get("/monthly-stats", authorize(['ADMIN', 'SUPER_ADMIN']), controller.getMonthlyStats.bind(controller));
router.get("/employe/:employeId", authorize(['ADMIN', 'CAISSIER', 'SUPER_ADMIN']), controller.getByEmploye.bind(controller));
router.get("/employe/:employeId/stats", authorize(['ADMIN', 'CAISSIER', 'SUPER_ADMIN']), controller.getAttendanceStats.bind(controller));
router.post("/", authorize(['ADMIN', 'SUPER_ADMIN']), controller.markAttendance.bind(controller));
router.put("/:id", authorize(['ADMIN', 'SUPER_ADMIN']), controller.updateAttendance.bind(controller));
export default router;
//# sourceMappingURL=attendance.routes.js.map