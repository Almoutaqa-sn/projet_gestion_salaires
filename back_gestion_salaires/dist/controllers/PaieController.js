import { PaieService } from "../services/PaieService.js";
const paieService = new PaieService();
export class PaieController {
    static async getAll(req, res) {
        try {
            const user = req.user;
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            if (page < 1 || limit < 1 || limit > 100) {
                return res.status(400).json({ message: "Paramètres de pagination invalides" });
            }
            let entrepriseId;
            if (user.role === 'SUPER_ADMIN') {
                entrepriseId = req.query.entrepriseId ? parseInt(req.query.entrepriseId) : undefined;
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
            const result = await paieService.getAllPaginated(entrepriseId, page, limit);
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
            const paie = await paieService.getById(id);
            if (!paie)
                return res.status(404).json({ message: "Paie non trouvée" });
            // Check authorization based on user's entreprise
            if (user.role === 'SUPER_ADMIN') {
                // Check if the paie belongs to an entreprise created by the super admin
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const cycle = await prisma.payrollCycle.findUnique({
                    where: { id: paie.cycleId },
                    select: { entrepriseId: true }
                });
                if (!cycle)
                    return res.status(404).json({ message: "Cycle non trouvé" });
                const entreprise = await prisma.entreprise.findUnique({
                    where: { id: cycle.entrepriseId },
                    select: { createdById: true }
                });
                if (!entreprise || entreprise.createdById !== user.id) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else if (user.role === 'ADMIN' || user.role === 'CAISSIER') {
                // Check if the paie belongs to the user's entreprise
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const cycle = await prisma.payrollCycle.findUnique({
                    where: { id: paie.cycleId },
                    select: { entrepriseId: true }
                });
                if (!cycle || cycle.entrepriseId !== user.entrepriseId) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else {
                return res.status(403).json({ message: "Accès refusé" });
            }
            res.json(paie);
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
    static async getByCycleId(req, res) {
        try {
            const cycleIdParam = req.params.cycleId;
            if (!cycleIdParam || isNaN(parseInt(cycleIdParam))) {
                return res.status(400).json({ message: "ID cycle invalide" });
            }
            const cycleId = parseInt(cycleIdParam);
            const user = req.user;
            // Check authorization
            if (user.role === 'SUPER_ADMIN') {
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const cycle = await prisma.payrollCycle.findUnique({
                    where: { id: cycleId },
                    select: { entrepriseId: true }
                });
                if (!cycle)
                    return res.status(404).json({ message: "Cycle non trouvé" });
                const entreprise = await prisma.entreprise.findUnique({
                    where: { id: cycle.entrepriseId },
                    select: { createdById: true }
                });
                if (!entreprise || entreprise.createdById !== user.id) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else if (user.role === 'ADMIN' || user.role === 'CAISSIER') {
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const cycle = await prisma.payrollCycle.findUnique({
                    where: { id: cycleId },
                    select: { entrepriseId: true }
                });
                if (!cycle || cycle.entrepriseId !== user.entrepriseId) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else {
                return res.status(403).json({ message: "Accès refusé" });
            }
            const paies = await paieService.getByCycleId(cycleId);
            res.json(paies);
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
    static async getByEmployeId(req, res) {
        try {
            const employeIdParam = req.params.employeId;
            if (!employeIdParam || isNaN(parseInt(employeIdParam))) {
                return res.status(400).json({ message: "ID employé invalide" });
            }
            const employeId = parseInt(employeIdParam);
            const user = req.user;
            // Check authorization
            if (user.role === 'SUPER_ADMIN') {
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const employe = await prisma.employe.findUnique({
                    where: { id: employeId },
                    select: { entrepriseId: true }
                });
                if (!employe)
                    return res.status(404).json({ message: "Employé non trouvé" });
                const entreprise = await prisma.entreprise.findUnique({
                    where: { id: employe.entrepriseId },
                    select: { createdById: true }
                });
                if (!entreprise || entreprise.createdById !== user.id) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else if (user.role === 'ADMIN' || user.role === 'CAISSIER') {
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const employe = await prisma.employe.findUnique({
                    where: { id: employeId },
                    select: { entrepriseId: true }
                });
                if (!employe || employe.entrepriseId !== user.entrepriseId) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else {
                return res.status(403).json({ message: "Accès refusé" });
            }
            const paies = await paieService.getByEmployeId(employeId);
            res.json(paies);
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
    static async creerCyclePaie(req, res) {
        try {
            const { nom, dateDebut, dateFin } = req.body;
            const user = req.user;
            if (!nom || !dateDebut || !dateFin) {
                return res.status(400).json({ message: "Nom, date de début et date de fin requis" });
            }
            let entrepriseId;
            if (user.role === 'SUPER_ADMIN') {
                return res.status(400).json({ message: "Super admin doit spécifier une entreprise" });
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
            const cycle = await paieService.creerCyclePaie({
                nom,
                dateDebut: new Date(dateDebut),
                dateFin: new Date(dateFin),
                entrepriseId,
                createdBy: user.id
            });
            res.status(201).json(cycle);
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
    static async calculerPaies(req, res) {
        try {
            const cycleIdParam = req.params.cycleId;
            if (!cycleIdParam || isNaN(parseInt(cycleIdParam))) {
                return res.status(400).json({ message: "ID cycle invalide" });
            }
            const cycleId = parseInt(cycleIdParam);
            const user = req.user;
            // Check authorization
            if (user.role === 'SUPER_ADMIN') {
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const cycle = await prisma.payrollCycle.findUnique({
                    where: { id: cycleId },
                    select: { entrepriseId: true }
                });
                if (!cycle)
                    return res.status(404).json({ message: "Cycle non trouvé" });
                const entreprise = await prisma.entreprise.findUnique({
                    where: { id: cycle.entrepriseId },
                    select: { createdById: true }
                });
                if (!entreprise || entreprise.createdById !== user.id) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else if (user.role === 'ADMIN') {
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const cycle = await prisma.payrollCycle.findUnique({
                    where: { id: cycleId },
                    select: { entrepriseId: true }
                });
                if (!cycle || cycle.entrepriseId !== user.entrepriseId) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else {
                return res.status(403).json({ message: "Accès refusé" });
            }
            const paies = await paieService.calculerPaies(cycleId);
            res.json({
                message: `${paies.length} paies calculées avec succès`,
                paies
            });
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
    static async effectuerPaiement(req, res) {
        try {
            const { paieId, modePaiement, montant, commentaires } = req.body;
            const user = req.user;
            if (!paieId || !modePaiement || !montant) {
                return res.status(400).json({ message: "Paie ID, mode de paiement et montant requis" });
            }
            if (user.role !== 'CAISSIER') {
                return res.status(403).json({ message: "Seuls les caissiers peuvent effectuer des paiements" });
            }
            // Check if paie belongs to user's entreprise
            const paie = await paieService.getById(paieId);
            if (!paie)
                return res.status(404).json({ message: "Paie non trouvée" });
            const { PrismaClient } = await import('@prisma/client');
            const prisma = new PrismaClient();
            const cycle = await prisma.payrollCycle.findUnique({
                where: { id: paie.cycleId },
                select: { entrepriseId: true }
            });
            if (!cycle || cycle.entrepriseId !== user.entrepriseId) {
                return res.status(403).json({ message: "Accès non autorisé" });
            }
            const paiement = await paieService.effectuerPaiement({
                paieId,
                caissierId: user.id,
                modePaiement,
                montant: parseFloat(montant),
                commentaires
            });
            res.status(201).json(paiement);
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
    static async getStatsCycle(req, res) {
        try {
            const cycleIdParam = req.params.cycleId;
            if (!cycleIdParam || isNaN(parseInt(cycleIdParam))) {
                return res.status(400).json({ message: "ID cycle invalide" });
            }
            const cycleId = parseInt(cycleIdParam);
            const user = req.user;
            // Check authorization
            if (user.role === 'SUPER_ADMIN') {
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const cycle = await prisma.payrollCycle.findUnique({
                    where: { id: cycleId },
                    select: { entrepriseId: true }
                });
                if (!cycle)
                    return res.status(404).json({ message: "Cycle non trouvé" });
                const entreprise = await prisma.entreprise.findUnique({
                    where: { id: cycle.entrepriseId },
                    select: { createdById: true }
                });
                if (!entreprise || entreprise.createdById !== user.id) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else if (user.role === 'ADMIN' || user.role === 'CAISSIER') {
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const cycle = await prisma.payrollCycle.findUnique({
                    where: { id: cycleId },
                    select: { entrepriseId: true }
                });
                if (!cycle || cycle.entrepriseId !== user.entrepriseId) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else {
                return res.status(403).json({ message: "Accès refusé" });
            }
            const stats = await paieService.getStatsCycle(cycleId);
            res.json(stats);
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
    static async getPaiesNonPayees(req, res) {
        try {
            const cycleIdParam = req.params.cycleId;
            if (!cycleIdParam || isNaN(parseInt(cycleIdParam))) {
                return res.status(400).json({ message: "ID cycle invalide" });
            }
            const cycleId = parseInt(cycleIdParam);
            const user = req.user;
            // Check authorization
            if (user.role === 'SUPER_ADMIN') {
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const cycle = await prisma.payrollCycle.findUnique({
                    where: { id: cycleId },
                    select: { entrepriseId: true }
                });
                if (!cycle)
                    return res.status(404).json({ message: "Cycle non trouvé" });
                const entreprise = await prisma.entreprise.findUnique({
                    where: { id: cycle.entrepriseId },
                    select: { createdById: true }
                });
                if (!entreprise || entreprise.createdById !== user.id) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else if (user.role === 'ADMIN' || user.role === 'CAISSIER') {
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const cycle = await prisma.payrollCycle.findUnique({
                    where: { id: cycleId },
                    select: { entrepriseId: true }
                });
                if (!cycle || cycle.entrepriseId !== user.entrepriseId) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
            }
            else {
                return res.status(403).json({ message: "Accès refusé" });
            }
            const paies = await paieService.getPaiesNonPayees(cycleId);
            res.json(paies);
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
}
//# sourceMappingURL=PaieController.js.map