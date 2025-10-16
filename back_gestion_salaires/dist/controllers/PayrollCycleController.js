import { PayrollCycleService } from "../services/PayrollCycleService.js";
const payrollCycleService = new PayrollCycleService();
export class PayrollCycleController {
    static async getAll(req, res) {
        try {
            const user = req.user;
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            // Validate pagination parameters
            if (page < 1 || limit < 1 || limit > 100) {
                return res.status(400).json({ message: "Paramètres de pagination invalides" });
            }
            let entrepriseId;
            if (user.role === 'SUPER_ADMIN') {
                // Super admin can see cycles for entreprises they created
                const entrepriseIdParam = req.query.entrepriseId ? parseInt(req.query.entrepriseId) : undefined;
                if (entrepriseIdParam) {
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
                else {
                    // Return paginated cycles for entreprises created by super admin
                    const { PrismaClient } = await import('@prisma/client');
                    const prisma = new PrismaClient();
                    const entreprises = await prisma.entreprise.findMany({
                        where: { createdById: user.id },
                        select: { id: true }
                    });
                    const entrepriseIds = entreprises.map(e => e.id);
                    const skip = (page - 1) * limit;
                    // For now, return empty result for super admin without entrepriseId
                    // TODO: Implement getAllPaginatedByCreator method
                    const result = {
                        data: [],
                        pagination: {
                            page,
                            limit,
                            total: 0,
                            totalPages: 0
                        }
                    };
                    return res.json(result);
                }
            }
            else if (user.role === 'ADMIN') {
                entrepriseId = user.entrepriseId;
                if (!entrepriseId) {
                    return res.status(400).json({ message: "Entreprise non trouvée pour cet utilisateur" });
                }
            }
            else {
                return res.status(403).json({ message: "Accès refusé" });
            }
            // Return paginated cycles for the entreprise
            const result = await payrollCycleService.getAllPaginated(entrepriseId, page, limit);
            res.json(result);
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
    static async getById(req, res) {
        try {
            const idParam = req.params.id;
            if (!idParam || isNaN(parseInt(idParam))) {
                return res.status(400).json({ message: "ID invalide" });
            }
            const id = parseInt(idParam);
            const user = req.user;
            const cycle = await payrollCycleService.getById(id);
            if (!cycle)
                return res.status(404).json({ message: "Cycle de paie non trouvé" });
            // Check authorization based on user's entreprise
            if (user.role === 'SUPER_ADMIN') {
                // Check if the cycle belongs to an entreprise created by the super admin
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const entreprise = await prisma.entreprise.findUnique({
                    where: { id: cycle.entrepriseId },
                    select: { createdById: true }
                });
                if (!entreprise || entreprise.createdById !== user.id) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else if (user.role === 'ADMIN') {
                // Check if the cycle belongs to the user's entreprise
                if (cycle.entrepriseId !== user.entrepriseId) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else {
                return res.status(403).json({ message: "Accès refusé" });
            }
            res.json(cycle);
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
    static async create(req, res) {
        try {
            const { nom, dateDebut, dateFin, commentaires } = req.body;
            const user = req.user;
            if (!nom || !dateDebut || !dateFin) {
                return res.status(400).json({ message: "Nom, date de début et date de fin requis" });
            }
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
            else if (user.role === 'ADMIN') {
                entrepriseId = user.entrepriseId;
                if (!entrepriseId) {
                    return res.status(400).json({ message: "Entreprise non trouvée pour cet utilisateur" });
                }
            }
            else {
                return res.status(403).json({ message: "Accès refusé" });
            }
            const cycle = await payrollCycleService.create({
                entrepriseId,
                nom,
                dateDebut: new Date(dateDebut),
                dateFin: new Date(dateFin),
                createdBy: user.id,
                commentaires
            });
            res.status(201).json(cycle);
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
    static async update(req, res) {
        try {
            const idParam = req.params.id;
            if (!idParam || isNaN(parseInt(idParam))) {
                return res.status(400).json({ message: "ID invalide" });
            }
            const id = parseInt(idParam);
            const user = req.user;
            // Check if cycle exists and user has access
            const existingCycle = await payrollCycleService.getById(id);
            if (!existingCycle)
                return res.status(404).json({ message: "Cycle de paie non trouvé" });
            if (user.role === 'SUPER_ADMIN') {
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const entreprise = await prisma.entreprise.findUnique({
                    where: { id: existingCycle.entrepriseId },
                    select: { createdById: true }
                });
                if (!entreprise || entreprise.createdById !== user.id) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else if (user.role === 'ADMIN') {
                if (existingCycle.entrepriseId !== user.entrepriseId) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else {
                return res.status(403).json({ message: "Accès refusé" });
            }
            const cycle = await payrollCycleService.update(id, req.body);
            res.json(cycle);
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
    static async delete(req, res) {
        try {
            const idParam = req.params.id;
            if (!idParam || isNaN(parseInt(idParam))) {
                return res.status(400).json({ message: "ID invalide" });
            }
            const id = parseInt(idParam);
            const user = req.user;
            // Check if cycle exists and user has access
            const existingCycle = await payrollCycleService.getById(id);
            if (!existingCycle)
                return res.status(404).json({ message: "Cycle de paie non trouvé" });
            if (user.role === 'SUPER_ADMIN') {
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const entreprise = await prisma.entreprise.findUnique({
                    where: { id: existingCycle.entrepriseId },
                    select: { createdById: true }
                });
                if (!entreprise || entreprise.createdById !== user.id) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else if (user.role === 'ADMIN') {
                if (existingCycle.entrepriseId !== user.entrepriseId) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else {
                return res.status(403).json({ message: "Accès refusé" });
            }
            await payrollCycleService.delete(id);
            res.status(204).send();
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
    static async calculateCycle(req, res) {
        try {
            const idParam = req.params.id;
            if (!idParam || isNaN(parseInt(idParam))) {
                return res.status(400).json({ message: "ID invalide" });
            }
            const id = parseInt(idParam);
            const user = req.user;
            // Check if cycle exists and user has access
            const existingCycle = await payrollCycleService.getById(id);
            if (!existingCycle)
                return res.status(404).json({ message: "Cycle de paie non trouvé" });
            if (user.role === 'SUPER_ADMIN') {
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const entreprise = await prisma.entreprise.findUnique({
                    where: { id: existingCycle.entrepriseId },
                    select: { createdById: true }
                });
                if (!entreprise || entreprise.createdById !== user.id) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else if (user.role === 'ADMIN') {
                if (existingCycle.entrepriseId !== user.entrepriseId) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else {
                return res.status(403).json({ message: "Accès refusé" });
            }
            const calculations = await payrollCycleService.calculatePayrollCycle(id);
            // Update cycle status to CALCULE and totals
            const totalMontant = calculations.reduce((sum, calc) => sum + calc.montant, 0);
            const nombreEmployes = calculations.length;
            await payrollCycleService.update(id, {
                statut: 'CALCULE',
                totalMontant,
                nombreEmployes
            });
            res.json({
                cycleId: id,
                calculations,
                summary: {
                    totalMontant,
                    nombreEmployes
                }
            });
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
    static async approveCycle(req, res) {
        try {
            const idParam = req.params.id;
            if (!idParam || isNaN(parseInt(idParam))) {
                return res.status(400).json({ message: "ID invalide" });
            }
            const id = parseInt(idParam);
            const user = req.user;
            // Check if cycle exists and user has access
            const existingCycle = await payrollCycleService.getById(id);
            if (!existingCycle)
                return res.status(404).json({ message: "Cycle de paie non trouvé" });
            if (user.role === 'SUPER_ADMIN') {
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const entreprise = await prisma.entreprise.findUnique({
                    where: { id: existingCycle.entrepriseId },
                    select: { createdById: true }
                });
                if (!entreprise || entreprise.createdById !== user.id) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else if (user.role === 'ADMIN') {
                if (existingCycle.entrepriseId !== user.entrepriseId) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else {
                return res.status(403).json({ message: "Accès refusé" });
            }
            const cycle = await payrollCycleService.approveCycle(id, user.id);
            res.json(cycle);
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
    static async processCycle(req, res) {
        try {
            const idParam = req.params.id;
            if (!idParam || isNaN(parseInt(idParam))) {
                return res.status(400).json({ message: "ID invalide" });
            }
            const id = parseInt(idParam);
            const { calculations } = req.body;
            const user = req.user;
            // Check if cycle exists and user has access
            const existingCycle = await payrollCycleService.getById(id);
            if (!existingCycle)
                return res.status(404).json({ message: "Cycle de paie non trouvé" });
            if (user.role === 'SUPER_ADMIN') {
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const entreprise = await prisma.entreprise.findUnique({
                    where: { id: existingCycle.entrepriseId },
                    select: { createdById: true }
                });
                if (!entreprise || entreprise.createdById !== user.id) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else if (user.role === 'CAISSIER') {
                if (existingCycle.entrepriseId !== user.entrepriseId) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else {
                return res.status(403).json({ message: "Accès refusé" });
            }
            const cycle = await payrollCycleService.generatePaymentsForCycle(id, calculations);
            res.json(cycle);
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
    static async cancelCycle(req, res) {
        try {
            const idParam = req.params.id;
            if (!idParam || isNaN(parseInt(idParam))) {
                return res.status(400).json({ message: "ID invalide" });
            }
            const id = parseInt(idParam);
            const user = req.user;
            // Check if cycle exists and user has access
            const existingCycle = await payrollCycleService.getById(id);
            if (!existingCycle)
                return res.status(404).json({ message: "Cycle de paie non trouvé" });
            if (user.role === 'SUPER_ADMIN') {
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const entreprise = await prisma.entreprise.findUnique({
                    where: { id: existingCycle.entrepriseId },
                    select: { createdById: true }
                });
                if (!entreprise || entreprise.createdById !== user.id) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else if (user.role === 'ADMIN') {
                if (existingCycle.entrepriseId !== user.entrepriseId) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else {
                return res.status(403).json({ message: "Accès refusé" });
            }
            const cycle = await payrollCycleService.cancelCycle(id);
            res.json(cycle);
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
    static async getCycleStats(req, res) {
        try {
            const idParam = req.params.id;
            if (!idParam || isNaN(parseInt(idParam))) {
                return res.status(400).json({ message: "ID invalide" });
            }
            const id = parseInt(idParam);
            const user = req.user;
            // Check if cycle exists and user has access
            const existingCycle = await payrollCycleService.getById(id);
            if (!existingCycle)
                return res.status(404).json({ message: "Cycle de paie non trouvé" });
            if (user.role === 'SUPER_ADMIN') {
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const entreprise = await prisma.entreprise.findUnique({
                    where: { id: existingCycle.entrepriseId },
                    select: { createdById: true }
                });
                if (!entreprise || entreprise.createdById !== user.id) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else if (user.role === 'ADMIN' || user.role === 'CAISSIER') {
                if (existingCycle.entrepriseId !== user.entrepriseId) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else {
                return res.status(403).json({ message: "Accès refusé" });
            }
            const stats = await payrollCycleService.getCycleStats(id);
            res.json(stats);
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
    static async getActiveCycles(req, res) {
        try {
            const user = req.user;
            let entrepriseId;
            if (user.role === 'SUPER_ADMIN') {
                // For super admin, we need to get cycles for all entreprises they created
                // This is a simplified version - in practice, you might want to aggregate
                return res.status(400).json({ message: "Super admin doit spécifier une entreprise" });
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
            const cycles = await payrollCycleService.getActiveCycles(entrepriseId);
            res.json(cycles);
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
}
//# sourceMappingURL=PayrollCycleController.js.map