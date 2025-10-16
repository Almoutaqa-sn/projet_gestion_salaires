import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
export async function register(req, res) {
    try {
        const { nom, email, password, role, entrepriseId } = req.body;
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser)
            return res.status(400).json({ message: "Email déjà utilisé" });
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await prisma.user.create({
            data: { nom, email, password: hashedPassword, role, entrepriseId },
        });
        res.status(201).json({ message: "Utilisateur créé", user });
    }
    catch (err) {
        res.status(500).json({ message: "Erreur serveur", error: err });
    }
}
export async function login(req, res) {
    try {
        const { email, password } = req.body;
        const user = await prisma.user.findUnique({ where: { email }, include: { entreprise: true } });
        if (!user)
            return res.status(401).json({ message: "Email ou mot de passe incorrect" });
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword)
            return res.status(401).json({ message: "Email ou mot de passe incorrect" });
        const token = jwt.sign({ id: user.id, role: user.role, entrepriseId: user.entrepriseId }, process.env.JWT_SECRET, { expiresIn: "1d" });
        res.json({ token, user: { id: user.id, nom: user.nom, role: user.role, entrepriseId: user.entrepriseId, entrepriseNom: user.entreprise?.nom, entrepriseLogo: user.entreprise?.logo } });
    }
    catch (err) {
        res.status(500).json({ message: "Erreur serveur", error: err });
    }
}
//# sourceMappingURL=authController.js.map