import { Router } from "express";
import { createUser, getUsersByEntreprise, deleteUser } from "../controllers/userController.js";
import { authenticate, authorize } from "../middlewares/authMiddleware.js";
const router = Router();
// Toutes les routes nécessitent une authentification
router.use(authenticate);
// Créer un utilisateur (seulement pour les admins)
router.post("/", authorize(['ADMIN', 'SUPER_ADMIN']), createUser);
// Récupérer les utilisateurs de l'entreprise (seulement pour les admins)
router.get("/", authorize(['ADMIN', 'SUPER_ADMIN']), getUsersByEntreprise);
// Supprimer un utilisateur (seulement pour les admins)
router.delete("/:id", authorize(['ADMIN', 'SUPER_ADMIN']), deleteUser);
export default router;
//# sourceMappingURL=user.routes.js.map