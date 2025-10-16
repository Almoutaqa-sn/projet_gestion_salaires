import { Router } from "express";
import { EntrepriseController } from "../controllers/EntrepriseController.js";
import { authenticate, authorize, authorizeEntreprise } from "../middlewares/authMiddleware.js";
import multer from "multer";
const router = Router();
const controller = new EntrepriseController();
const upload = multer({ dest: 'uploads/' });
router.get("/", authenticate, controller.getAll.bind(controller));
router.get("/:id", authenticate, authorizeEntreprise, controller.getById.bind(controller));
router.get("/:nom", authenticate, controller.getByNom.bind(controller));
router.post("/", authenticate, authorize(['SUPER_ADMIN']), upload.single('logo'), controller.create.bind(controller));
router.put("/:id", authenticate, authorizeEntreprise, upload.single('logo'), controller.update.bind(controller));
router.delete("/:id", authenticate, authorizeEntreprise, controller.delete.bind(controller));
export default router;
//# sourceMappingURL=entreprise.routes.js.map