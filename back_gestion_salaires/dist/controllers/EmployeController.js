import { EmployeService } from "../services/EmployeService.js";
const service = new EmployeService();
export class EmployeController {
    async getAll(req, res) {
        try {
            const user = req.user;
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const entrepriseId = req.query.entrepriseId ? parseInt(req.query.entrepriseId) : undefined;
            // Validate pagination parameters
            if (page < 1 || limit < 1 || limit > 100) {
                return res.status(400).json({ message: "Paramètres de pagination invalides" });
            }
            let result;
            if (user.role === 'SUPER_ADMIN') {
                if (entrepriseId) {
                    // Check if entreprise is created by super admin
                    const { PrismaClient } = await import('@prisma/client');
                    const prisma = new PrismaClient();
                    const entreprise = await prisma.entreprise.findUnique({
                        where: { id: entrepriseId },
                        select: { createdById: true }
                    });
                    if (!entreprise || entreprise.createdById !== user.id) {
                        return res.status(403).json({ message: "Accès non autorisé" });
                    }
                    result = await service.getAllPaginated(entrepriseId, page, limit);
                }
                else {
                    result = await service.getAllPaginatedByCreator(user.id, page, limit);
                }
            }
            else if (user.role === 'ADMIN' || user.role === 'CAISSIER') {
                let entrepriseIdToUse;
                if (entrepriseId) {
                    if (user.entrepriseId && user.entrepriseId !== entrepriseId) {
                        return res.status(403).json({ message: "Accès non autorisé" });
                    }
                    entrepriseIdToUse = entrepriseId;
                }
                else {
                    entrepriseIdToUse = user.entrepriseId;
                }
                if (!entrepriseIdToUse) {
                    return res.status(400).json({ message: "Entreprise non trouvée pour cet utilisateur" });
                }
                result = await service.getAllPaginated(entrepriseIdToUse, page, limit);
            }
            else {
                return res.status(403).json({ message: "Accès refusé" });
            }
            res.json(result);
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
    async getOne(req, res) {
        try {
            const id = Number(req.params.id);
            const user = req.user;
            const entrepriseId = req.query.entrepriseId ? parseInt(req.query.entrepriseId) : undefined;
            let allowedEntrepriseIds;
            if (user.role === 'SUPER_ADMIN') {
                // Get entreprises created by super admin
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const entreprises = await prisma.entreprise.findMany({
                    where: { createdById: user.id },
                    select: { id: true }
                });
                allowedEntrepriseIds = entreprises.map(e => e.id);
            }
            else if (user.role === 'ADMIN' || user.role === 'CAISSIER') {
                if (entrepriseId) {
                    if (user.entrepriseId && user.entrepriseId !== entrepriseId) {
                        return res.status(403).json({ message: "Accès non autorisé" });
                    }
                    allowedEntrepriseIds = [entrepriseId];
                }
                else {
                    allowedEntrepriseIds = user.entrepriseId ? [user.entrepriseId] : [];
                }
            }
            else {
                allowedEntrepriseIds = [];
            }
            const employe = await service.getOne(id, allowedEntrepriseIds);
            res.json(employe);
        }
        catch (err) {
            if (err.message === "Employé non trouvé") {
                return res.status(404).json({ message: err.message });
            }
            if (err.message === "Accès non autorisé") {
                return res.status(403).json({ message: err.message });
            }
            res.status(500).json({ message: err.message });
        }
    }
    async create(req, res) {
        try {
            const user = req.user;
            let entrepriseId;
            if (user.role === 'SUPER_ADMIN') {
                entrepriseId = req.body.entrepriseId;
                if (!entrepriseId) {
                    return res.status(400).json({ message: "EntrepriseId requis pour le super admin" });
                }
                // Check if entreprise is created by super admin
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const entreprise = await prisma.entreprise.findUnique({
                    where: { id: entrepriseId },
                    select: { createdById: true }
                });
                if (!entreprise || entreprise.createdById !== user.id) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else {
                entrepriseId = user.entrepriseId;
                if (!entrepriseId) {
                    return res.status(400).json({ message: "Entreprise non trouvée pour cet utilisateur" });
                }
            }
            const employeData = { ...req.body, entrepriseId };
            const employe = await service.create(employeData);
            res.status(201).json(employe);
        }
        catch (err) {
            res.status(400).json({ message: err.message });
        }
    }
    async update(req, res) {
        try {
            const id = Number(req.params.id);
            const user = req.user;
            const entrepriseId = req.query.entrepriseId ? parseInt(req.query.entrepriseId) : undefined;
            let allowedEntrepriseIds;
            if (user.role === 'SUPER_ADMIN') {
                // Get entreprises created by super admin
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const entreprises = await prisma.entreprise.findMany({
                    where: { createdById: user.id },
                    select: { id: true }
                });
                allowedEntrepriseIds = entreprises.map(e => e.id);
            }
            else if (user.role === 'ADMIN' || user.role === 'CAISSIER') {
                if (entrepriseId) {
                    if (user.entrepriseId && user.entrepriseId !== entrepriseId) {
                        return res.status(403).json({ message: "Accès non autorisé" });
                    }
                    allowedEntrepriseIds = [entrepriseId];
                }
                else {
                    allowedEntrepriseIds = user.entrepriseId ? [user.entrepriseId] : [];
                }
            }
            else {
                allowedEntrepriseIds = [];
            }
            const employe = await service.update(id, req.body, allowedEntrepriseIds);
            res.json(employe);
        }
        catch (err) {
            if (err.message === "Employé non trouvé") {
                return res.status(404).json({ message: err.message });
            }
            if (err.message === "Accès non autorisé") {
                return res.status(403).json({ message: err.message });
            }
            res.status(400).json({ message: err.message });
        }
    }
    async search(req, res) {
        try {
            const user = req.user;
            const query = req.query.q;
            if (!query || query.trim().length < 3) {
                return res.status(400).json({ message: "Requête de recherche trop courte" });
            }
            let entrepriseId;
            if (user.role === 'SUPER_ADMIN') {
                const entrepriseIdParam = req.query.entrepriseId ? parseInt(req.query.entrepriseId) : undefined;
                if (!entrepriseIdParam) {
                    return res.status(400).json({ message: "EntrepriseId requis pour le super admin" });
                }
                // Check if entreprise is created by super admin
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const entreprise = await prisma.entreprise.findUnique({
                    where: { id: entrepriseIdParam },
                    select: { createdById: true }
                });
                if (!entreprise || entreprise.createdById !== user.id) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
                entrepriseId = entrepriseIdParam;
            }
            else if (user.role === 'ADMIN' || user.role === 'CAISSIER') {
                entrepriseId = user.entrepriseId;
                if (!entrepriseId) {
                    return res.status(400).json({ message: "Entreprise non trouvée pour cet utilisateur" });
                }
            }
            else {
                return res.status(403).json({ message: "Accès refusé" });
            }
            const employes = await service.searchByNameOrContract(entrepriseId, query.trim());
            res.json(employes);
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
    async getUnpaid(req, res) {
        try {
            const user = req.user;
            let entrepriseId;
            if (user.role === 'SUPER_ADMIN') {
                const entrepriseIdParam = req.query.entrepriseId ? parseInt(req.query.entrepriseId) : undefined;
                if (!entrepriseIdParam) {
                    return res.status(400).json({ message: "EntrepriseId requis pour le super admin" });
                }
                // Check if entreprise is created by super admin
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const entreprise = await prisma.entreprise.findUnique({
                    where: { id: entrepriseIdParam },
                    select: { createdById: true }
                });
                if (!entreprise || entreprise.createdById !== user.id) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
                entrepriseId = entrepriseIdParam;
            }
            else if (user.role === 'ADMIN' || user.role === 'CAISSIER') {
                entrepriseId = user.entrepriseId;
                if (!entrepriseId) {
                    return res.status(400).json({ message: "Entreprise non trouvée pour cet utilisateur" });
                }
            }
            else {
                return res.status(403).json({ message: "Accès refusé" });
            }
            // Get all employees for the entreprise
            const allEmployes = await service.getAll(entrepriseId);
            // Get all payments for the entreprise to determine unpaid employees
            const { PrismaClient } = await import('@prisma/client');
            const prisma = new PrismaClient();
            const allPaiements = await prisma.paiement.findMany({
                where: {
                    employe: {
                        entrepriseId
                    }
                },
                select: {
                    employeId: true
                }
            });
            // Create a set of paid employee IDs
            const paidEmployeIds = new Set(allPaiements.map(p => p.employeId));
            // Filter employees who haven't been paid
            const unpaidEmployes = allEmployes.filter(employe => !paidEmployeIds.has(employe.id));
            res.json(unpaidEmployes);
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
    async delete(req, res) {
        try {
            const id = Number(req.params.id);
            const user = req.user;
            const entrepriseId = req.query.entrepriseId ? parseInt(req.query.entrepriseId) : undefined;
            let allowedEntrepriseIds;
            if (user.role === 'SUPER_ADMIN') {
                // Get entreprises created by super admin
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const entreprises = await prisma.entreprise.findMany({
                    where: { createdById: user.id },
                    select: { id: true }
                });
                allowedEntrepriseIds = entreprises.map(e => e.id);
            }
            else if (user.role === 'ADMIN' || user.role === 'CAISSIER') {
                if (entrepriseId) {
                    if (user.entrepriseId && user.entrepriseId !== entrepriseId) {
                        return res.status(403).json({ message: "Accès non autorisé" });
                    }
                    allowedEntrepriseIds = [entrepriseId];
                }
                else {
                    allowedEntrepriseIds = user.entrepriseId ? [user.entrepriseId] : [];
                }
            }
            else {
                allowedEntrepriseIds = [];
            }
            await service.delete(id, allowedEntrepriseIds);
            res.json({ message: "Employé supprimé" });
        }
        catch (err) {
            if (err.message === "Employé non trouvé") {
                return res.status(404).json({ message: err.message });
            }
            if (err.message === "Accès non autorisé") {
                return res.status(403).json({ message: err.message });
            }
            res.status(400).json({ message: err.message });
        }
    }
}
//# sourceMappingURL=EmployeController.js.map