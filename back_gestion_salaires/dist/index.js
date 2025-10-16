import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import entrepriseRoutes from "./routes/entreprise.routes.js";
import employeRoutes from "./routes/employe.route.js";
import paiementRoutes from "./routes/paiement.routes.js";
import attendanceRoutes from "./routes/attendance.routes.js";
import payrollRoutes from "./routes/payroll.routes.js";
import paieRoutes from "./routes/paie.routes.js";
import userRoutes from "./routes/user.routes.js";
const app = express();
app.use(express.json());
app.use(cors());
app.use('/uploads', express.static('uploads'));
console.log('=============');
// Routes d'authentification
app.use("/auth", authRoutes);
// Routes pour la gestion des entreprises
app.use("/entreprises", entrepriseRoutes);
// Routes pour la gestion des employés
app.use("/employes", employeRoutes);
// Routes pour la gestion des paiements
app.use("/paiements", paiementRoutes);
// Routes pour la gestion des pointages
app.use("/attendances", attendanceRoutes);
// Routes pour la gestion des cycles de paie
app.use("/payroll-cycles", payrollRoutes);
// Routes pour la gestion des paies
app.use("/paies", paieRoutes);
// Routes pour la gestion des utilisateurs
app.use("/users", userRoutes);
// Route de test pour vérifier que le backend fonctionne
app.get("/test-employes", (req, res) => {
    res.json({ message: "La route de test employé fonctionne", timestamp: new Date().toISOString() });
});
app.listen(3000, () => {
    console.log("Serveur backend démarré sur http://localhost:3000");
});
//# sourceMappingURL=index.js.map