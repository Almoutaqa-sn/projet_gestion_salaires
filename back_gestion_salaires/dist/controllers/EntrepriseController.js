import { EntrepriseService } from "../services/EntrepriseService.js";
const service = new EntrepriseService();
export class EntrepriseController {
    async getAll(req, res) {
        console.log(" GET /entreprises appelé");
        const user = req.user;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        if (page < 1 || limit < 1 || limit > 100) {
            return res.status(400).json({ message: "Paramètres de pagination invalides" });
        }
        let result;
        if (user.role === 'SUPER_ADMIN') {
            result = await service.getAllPaginatedByCreator(user.id, page, limit);
        }
        else if (user.role === 'ADMIN' || user.role === 'CAISSIER') {
            if (!user.entrepriseId) {
                return res.status(400).json({ message: "Entreprise non trouvée pour cet utilisateur" });
            }
            result = await service.getAllPaginatedByIds([user.entrepriseId], page, limit);
        }
        else {
            return res.status(403).json({ message: "Accès refusé" });
        }
        // Add employee count to each entreprise
        const { PrismaClient } = await import('@prisma/client');
        const prisma = new PrismaClient();
        for (const entreprise of result.data) {
            const count = await prisma.employe.count({
                where: { entrepriseId: entreprise.id }
            });
            entreprise.employeeCount = count;
        }
        console.log(`Entreprises trouvées: ${result.data.length} sur ${result.pagination.total}`);
        res.json(result);
    }
    async getById(req, res) {
        try {
            const entreprise = await service.getById(Number(req.params.id));
            res.json(entreprise);
        }
        catch (err) {
            res.status(404).json({ message: err.message });
        }
    }
    async getByNom(req, res) {
        try {
            const nom = req.params.nom;
            const entreprise = await service.getByNom(nom ? nom : "");
            if (!entreprise) {
                return res.status(404).json({ message: "Entreprise introuvable" });
            }
            res.json(entreprise);
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
    async create(req, res) {
        try {
            const user = req.user;
            const data = { ...req.body, createdById: user.id };
            if (req.file) {
                data.logo = req.file.filename;
            }
            else {
                delete data.logo;
            }
            const newEnt = await service.create(data);
            // Create admin user if provided
            if (req.body.adminNom && req.body.adminEmail && req.body.adminPassword) {
                const adminNom = req.body.adminNom.trim();
                const adminEmail = req.body.adminEmail.trim();
                const adminPassword = req.body.adminPassword.trim();
                if (!adminEmail || !adminNom || !adminPassword) {
                    throw new Error('Informations admin incomplètes');
                }
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const existingUser = await prisma.user.findUnique({ where: { email: adminEmail } });
                if (existingUser) {
                    throw new Error('Email déjà utilisé');
                }
                const bcrypt = await import('bcrypt');
                const hashedPassword = await bcrypt.hash(adminPassword, 10);
                await prisma.user.create({
                    data: {
                        nom: adminNom,
                        email: adminEmail,
                        password: hashedPassword,
                        role: 'ADMIN',
                        entrepriseId: newEnt.id
                    }
                });
            }
            res.status(201).json(newEnt);
        }
        catch (err) {
            res.status(400).json({ message: err.message });
        }
    }
    async update(req, res) {
        try {
            const data = { ...req.body };
            if (req.file) {
                data.logo = req.file.filename;
            }
            else if (req.body.logo === '') {
                // Allow explicit logo removal
                data.logo = null;
            }
            const updated = await service.update(Number(req.params.id), data);
            res.json(updated);
        }
        catch (err) {
            res.status(400).json({ message: err.message });
        }
    }
    async delete(req, res) {
        try {
            await service.delete(Number(req.params.id));
            res.json({ message: "Entreprise supprimée" });
        }
        catch (err) {
            res.status(400).json({ message: err.message });
        }
    }
}
//# sourceMappingURL=EntrepriseController.js.map