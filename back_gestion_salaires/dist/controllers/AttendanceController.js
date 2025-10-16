import { AttendanceService } from "../services/AttendanceService.js";
const service = new AttendanceService();
export class AttendanceController {
    async getByEntreprise(req, res) {
        try {
            const user = req.user;
            const entrepriseId = req.query.entrepriseId ? parseInt(req.query.entrepriseId) : undefined;
            let allowedEntrepriseId;
            if (user.role === 'SUPER_ADMIN') {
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
                allowedEntrepriseId = entrepriseId;
            }
            else if (user.role === 'ADMIN' || user.role === 'CAISSIER') {
                if (entrepriseId) {
                    if (user.entrepriseId && user.entrepriseId !== entrepriseId) {
                        return res.status(403).json({ message: "Accès non autorisé" });
                    }
                    allowedEntrepriseId = entrepriseId;
                }
                else {
                    allowedEntrepriseId = user.entrepriseId;
                }
                if (!allowedEntrepriseId) {
                    return res.status(400).json({ message: "Entreprise non trouvée pour cet utilisateur" });
                }
            }
            else {
                return res.status(403).json({ message: "Accès refusé" });
            }
            const attendances = await service.getAllByEntreprise(allowedEntrepriseId);
            res.json(attendances);
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
    async getByEntreprisePaginated(req, res) {
        try {
            const user = req.user;
            const entrepriseId = req.query.entrepriseId ? parseInt(req.query.entrepriseId) : undefined;
            const page = req.query.page ? parseInt(req.query.page) : 1;
            const limit = req.query.limit ? parseInt(req.query.limit) : 10;
            let allowedEntrepriseId;
            if (user.role === 'SUPER_ADMIN') {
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
                allowedEntrepriseId = entrepriseId;
            }
            else if (user.role === 'ADMIN' || user.role === 'CAISSIER') {
                if (entrepriseId) {
                    if (user.entrepriseId && user.entrepriseId !== entrepriseId) {
                        return res.status(403).json({ message: "Accès non autorisé" });
                    }
                    allowedEntrepriseId = entrepriseId;
                }
                else {
                    allowedEntrepriseId = user.entrepriseId;
                }
                if (!allowedEntrepriseId) {
                    return res.status(400).json({ message: "Entreprise non trouvée pour cet utilisateur" });
                }
            }
            else {
                return res.status(403).json({ message: "Accès refusé" });
            }
            const result = await service.getAllByEntreprisePaginated(allowedEntrepriseId, page, limit);
            res.json(result);
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
    async getByEmploye(req, res) {
        try {
            const employeId = parseInt(req.params.employeId);
            const user = req.user;
            // Vérifier que l'employé appartient à une entreprise accessible
            const { PrismaClient } = await import('@prisma/client');
            const prisma = new PrismaClient();
            const employe = await prisma.employe.findUnique({
                where: { id: employeId },
                select: { entrepriseId: true }
            });
            if (!employe) {
                return res.status(404).json({ message: "Employé non trouvé" });
            }
            let allowed = false;
            if (user.role === 'SUPER_ADMIN') {
                const entreprise = await prisma.entreprise.findUnique({
                    where: { id: employe.entrepriseId },
                    select: { createdById: true }
                });
                allowed = entreprise?.createdById === user.id;
            }
            else if (user.role === 'ADMIN' || user.role === 'CAISSIER') {
                allowed = user.entrepriseId === employe.entrepriseId;
            }
            if (!allowed) {
                return res.status(403).json({ message: "Accès non autorisé" });
            }
            const attendances = await service.getByEmploye(employeId);
            res.json(attendances);
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
    async markAttendance(req, res) {
        try {
            const { employeId, date, present, heuresTravaillees } = req.body;
            const user = req.user;
            // Vérifier que l'employé appartient à une entreprise accessible
            const { PrismaClient } = await import('@prisma/client');
            const prisma = new PrismaClient();
            const employe = await prisma.employe.findUnique({
                where: { id: employeId },
                select: { entrepriseId: true }
            });
            if (!employe) {
                return res.status(404).json({ message: "Employé non trouvé" });
            }
            let allowed = false;
            if (user.role === 'SUPER_ADMIN') {
                const entreprise = await prisma.entreprise.findUnique({
                    where: { id: employe.entrepriseId },
                    select: { createdById: true }
                });
                allowed = entreprise?.createdById === user.id;
            }
            else if (user.role === 'ADMIN') {
                allowed = user.entrepriseId === employe.entrepriseId;
            }
            else {
                return res.status(403).json({ message: "Seul l'admin peut marquer les présences" });
            }
            if (!allowed) {
                return res.status(403).json({ message: "Accès non autorisé" });
            }
            const attendance = await service.markAttendance(employeId, new Date(date), present, heuresTravaillees, employe.entrepriseId);
            res.status(201).json(attendance);
        }
        catch (err) {
            res.status(400).json({ message: err.message });
        }
    }
    async updateAttendance(req, res) {
        try {
            const id = parseInt(req.params.id);
            const { present, heuresTravaillees } = req.body;
            const user = req.user;
            // Vérifier l'accès via l'attendance existante
            const { PrismaClient } = await import('@prisma/client');
            const prisma = new PrismaClient();
            const attendance = await prisma.attendance.findUnique({
                where: { id },
                select: { entrepriseId: true }
            });
            if (!attendance) {
                return res.status(404).json({ message: "Pointage non trouvé" });
            }
            let allowed = false;
            if (user.role === 'SUPER_ADMIN') {
                const entreprise = await prisma.entreprise.findUnique({
                    where: { id: attendance.entrepriseId },
                    select: { createdById: true }
                });
                allowed = entreprise?.createdById === user.id;
            }
            else if (user.role === 'ADMIN') {
                allowed = user.entrepriseId === attendance.entrepriseId;
            }
            else {
                return res.status(403).json({ message: "Seul l'admin peut modifier les pointages" });
            }
            if (!allowed) {
                return res.status(403).json({ message: "Accès non autorisé" });
            }
            const updated = await service.updateAttendance(id, { present, heuresTravaillees });
            res.json(updated);
        }
        catch (err) {
            if (err.message === "Pointage non trouvé") {
                return res.status(404).json({ message: err.message });
            }
            res.status(400).json({ message: err.message });
        }
    }
    async getAttendanceStats(req, res) {
        try {
            const employeId = parseInt(req.params.employeId);
            const { startDate, endDate } = req.query;
            const user = req.user;
            if (!startDate || !endDate) {
                return res.status(400).json({ message: "Dates de début et fin requises" });
            }
            // Vérifier l'accès
            const { PrismaClient } = await import('@prisma/client');
            const prisma = new PrismaClient();
            const employe = await prisma.employe.findUnique({
                where: { id: employeId },
                select: { entrepriseId: true }
            });
            if (!employe) {
                return res.status(404).json({ message: "Employé non trouvé" });
            }
            let allowed = false;
            if (user.role === 'SUPER_ADMIN') {
                const entreprise = await prisma.entreprise.findUnique({
                    where: { id: employe.entrepriseId },
                    select: { createdById: true }
                });
                allowed = entreprise?.createdById === user.id;
            }
            else if (user.role === 'ADMIN' || user.role === 'CAISSIER') {
                allowed = user.entrepriseId === employe.entrepriseId;
            }
            if (!allowed) {
                return res.status(403).json({ message: "Accès non autorisé" });
            }
            const stats = await service.getAttendanceStats(employeId, new Date(startDate), new Date(endDate));
            res.json(stats);
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
    async getMonthlyStats(req, res) {
        try {
            const user = req.user;
            const entrepriseId = req.query.entrepriseId ? parseInt(req.query.entrepriseId) : undefined;
            const year = req.query.year ? parseInt(req.query.year) : new Date().getFullYear();
            let allowedEntrepriseId;
            if (user.role === 'SUPER_ADMIN') {
                if (!entrepriseId) {
                    return res.status(400).json({ message: "EntrepriseId requis pour le super admin" });
                }
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const entreprise = await prisma.entreprise.findUnique({
                    where: { id: entrepriseId },
                    select: { createdById: true }
                });
                if (!entreprise || entreprise.createdById !== user.id) {
                    return res.status(403).json({ message: "Accès non autorisé" });
                }
                allowedEntrepriseId = entrepriseId;
            }
            else if (user.role === 'ADMIN') {
                if (entrepriseId) {
                    if (user.entrepriseId && user.entrepriseId !== entrepriseId) {
                        return res.status(403).json({ message: "Accès non autorisé" });
                    }
                    allowedEntrepriseId = entrepriseId;
                }
                else {
                    allowedEntrepriseId = user.entrepriseId;
                }
                if (!allowedEntrepriseId) {
                    return res.status(400).json({ message: "Entreprise non trouvée pour cet utilisateur" });
                }
            }
            else {
                return res.status(403).json({ message: "Accès refusé" });
            }
            const stats = await service.getMonthlyAttendanceStats(allowedEntrepriseId, year);
            res.json(stats);
        }
        catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
}
//# sourceMappingURL=AttendanceController.js.map