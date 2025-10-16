import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
export async function createUser(req, res) {
    try {
        const { nom, email, password, role } = req.body;
        const user = req.user;
        // Vérifier que l'utilisateur connecté est admin
        if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
            return res.status(403).json({ message: "Accès refusé. Seuls les administrateurs peuvent créer des utilisateurs." });
        }
        // Vérifier que le rôle est valide (seulement CAISSIER pour les admins normaux)
        if (user.role === 'ADMIN' && role !== 'CAISSIER') {
            return res.status(403).json({ message: "Les administrateurs ne peuvent créer que des caissiers." });
        }
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser)
            return res.status(400).json({ message: "Email déjà utilisé" });
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await prisma.user.create({
            data: {
                nom,
                email,
                password: hashedPassword,
                role,
                entrepriseId: user.entrepriseId
            },
            select: {
                id: true,
                nom: true,
                email: true,
                role: true,
                createdAt: true
            }
        });
        res.status(201).json({ message: "Utilisateur créé avec succès", user: newUser });
    }
    catch (err) {
        console.error('Erreur lors de la création de l\'utilisateur:', err);
        res.status(500).json({ message: "Erreur serveur", error: err });
    }
}
export async function getUsersByEntreprise(req, res) {
    try {
        const user = req.user;
        // Vérifier que l'utilisateur connecté est admin
        if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
            return res.status(403).json({ message: "Accès refusé" });
        }
        const users = await prisma.user.findMany({
            where: { entrepriseId: user.entrepriseId },
            select: {
                id: true,
                nom: true,
                email: true,
                role: true,
                createdAt: true,
                updatedAt: true
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json(users);
    }
    catch (err) {
        console.error('Erreur lors de la récupération des utilisateurs:', err);
        res.status(500).json({ message: "Erreur serveur", error: err });
    }
}
export async function deleteUser(req, res) {
    try {
        const { id } = req.params;
        const user = req.user;
        if (!id) {
            return res.status(400).json({ message: "ID utilisateur requis" });
        }
        // Vérifier que l'utilisateur connecté est admin
        if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
            return res.status(403).json({ message: "Accès refusé" });
        }
        const userId = parseInt(id);
        if (isNaN(userId)) {
            return res.status(400).json({ message: "ID utilisateur invalide" });
        }
        // Vérifier que l'utilisateur à supprimer appartient à la même entreprise
        const userToDelete = await prisma.user.findUnique({
            where: { id: userId },
            select: { entrepriseId: true, role: true }
        });
        if (!userToDelete) {
            return res.status(404).json({ message: "Utilisateur non trouvé" });
        }
        if (userToDelete.entrepriseId !== user.entrepriseId) {
            return res.status(403).json({ message: "Accès refusé" });
        }
        // Empêcher la suppression d'autres admins
        if (userToDelete.role === 'ADMIN' && user.role !== 'SUPER_ADMIN') {
            return res.status(403).json({ message: "Vous ne pouvez pas supprimer un administrateur" });
        }
        await prisma.user.delete({
            where: { id: userId }
        });
        res.json({ message: "Utilisateur supprimé avec succès" });
    }
    catch (err) {
        console.error('Erreur lors de la suppression de l\'utilisateur:', err);
        res.status(500).json({ message: "Erreur serveur", error: err });
    }
}
//# sourceMappingURL=userController.js.map