import { Router } from "express";
import { PaieController } from "../controllers/PaieController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
const router = Router();
// Appliquer le middleware d'authentification à toutes les routes
router.use(authenticate);
// Routes pour la gestion des paies
router.get("/", PaieController.getAll);
router.get("/:id", PaieController.getById);
router.get("/cycle/:cycleId", PaieController.getByCycleId);
router.get("/employe/:employeId", PaieController.getByEmployeId);
// Routes pour les cycles de paie
router.post("/cycle/creer", PaieController.creerCyclePaie);
router.post("/cycle/:cycleId/calculer", PaieController.calculerPaies);
// Routes pour les paiements
router.post("/paiement", PaieController.effectuerPaiement);
// Routes pour les statistiques
router.get("/cycle/:cycleId/stats", PaieController.getStatsCycle);
router.get("/cycle/:cycleId/non-payees", PaieController.getPaiesNonPayees);
export default router;
//# sourceMappingURL=paie.routes.js.map