import { PaiementRepository } from "../repositories/PaiementRepository.js";
import { AttendanceRepository } from "../repositories/AttendanceRepository.js";
import { TypeContrat } from "@prisma/client";
const paiementRepo = new PaiementRepository();
const attendanceRepo = new AttendanceRepository();
export class PaiementService {
    async getAll(entrepriseId) {
        if (entrepriseId) {
            return paiementRepo.findByEntrepriseId(entrepriseId);
        }
        return paiementRepo.findAll();
    }
    async getAllPaginated(entrepriseId, page = 1, limit = 2) {
        const skip = (page - 1) * limit;
        const [data, total] = await Promise.all([
            paiementRepo.findByEntrepriseIdPaginated(entrepriseId, skip, limit),
            paiementRepo.countByEntrepriseId(entrepriseId)
        ]);
        const totalPages = Math.ceil(total / limit);
        return {
            data,
            pagination: {
                page,
                limit,
                total,
                totalPages
            }
        };
    }
    async getAllPaginatedByCreator(creatorId, page = 1, limit = 2) {
        // Get entreprise ids created by the user
        const { PrismaClient } = await import('@prisma/client');
        const prisma = new PrismaClient();
        const entreprises = await prisma.entreprise.findMany({
            where: { createdById: creatorId },
            select: { id: true }
        });
        const entrepriseIds = entreprises.map(e => e.id);
        if (entrepriseIds.length === 0) {
            return {
                data: [],
                pagination: {
                    page,
                    limit,
                    total: 0,
                    totalPages: 0
                }
            };
        }
        const skip = (page - 1) * limit;
        const [data, total] = await Promise.all([
            paiementRepo.findByEntrepriseIdsPaginated(entrepriseIds, skip, limit),
            paiementRepo.countByEntrepriseIds(entrepriseIds)
        ]);
        const totalPages = Math.ceil(total / limit);
        return {
            data,
            pagination: {
                page,
                limit,
                total,
                totalPages
            }
        };
    }
    async getById(id) {
        return paiementRepo.findById(id);
    }
    async getByEmployeId(employeId) {
        return paiementRepo.findByEmployeId(employeId);
    }
    async create(data) {
        return paiementRepo.create({
            montant: data.montant,
            employeId: data.employeId,
            caissierId: data.caissierId || undefined,
            description: data.description || undefined
        });
    }
    // Méthode pour calculer le salaire d'un employé sur une période
    async calculateSalary(employeId, startDate, endDate) {
        const { PrismaClient } = await import('@prisma/client');
        const prisma = new PrismaClient();
        const employe = await prisma.employe.findUnique({
            where: { id: employeId },
            include: { entreprise: { include: { configuration: true } } }
        });
        if (!employe)
            throw new Error("Employé non trouvé");
        const salaireBase = employe.salaire;
        const typeContrat = employe.typeContrat;
        const config = employe.entreprise.configuration;
        const heuresParJour = config?.heuresParJour || 8;
        const joursParSemaine = config?.joursParSemaine || 6;
        // Récupérer les présences de l'employé sur la période
        const periodAttendances = await attendanceRepo.findByEmployeIdAndDateRange(employeId, startDate, endDate);
        // Calculer les absences non justifiées
        const absencesNonJustifiees = periodAttendances.filter((a) => !a.present && !a.justifie).length;
        // Calculer les heures totales travaillées
        let totalHeures = 0;
        for (const attendance of periodAttendances) {
            if (attendance.present) {
                totalHeures += attendance.heuresTravaillees || 0;
            }
            else if (attendance.justifie && typeContrat !== TypeContrat.JOURNALIER) {
                // Pour les absences justifiées (sauf pour journalier), compter les heures standard
                totalHeures += heuresParJour;
            }
            // Pour journalier : seules les présences sont payées
        }
        // Calculer le nombre total de jours ouvrables dans la période
        const joursFeries = await this.getJoursFeries(startDate, endDate);
        const joursOuvrables = this.getJoursOuvrables(startDate, endDate, joursFeries);
        let salaireCalcule = 0;
        switch (typeContrat) {
            case TypeContrat.JOURNALIER:
                // Calcul basé sur les heures travaillées, absences justifiées payées au taux standard
                const tauxHoraire = salaireBase / heuresParJour;
                salaireCalcule = totalHeures * tauxHoraire;
                break;
            case TypeContrat.HEBDOMADAIRE:
                // Calcul basé sur les jours travaillés, absences justifiées payées
                const absencesJustifiees = periodAttendances.filter((a) => !a.present && a.justifie).length;
                const joursPayes = joursOuvrables - absencesNonJustifiees;
                salaireCalcule = (salaireBase / joursOuvrables) * joursPayes;
                break;
            case TypeContrat.MENSUEL:
                // Prise en compte des congés payés et jours fériés
                salaireCalcule = salaireBase * (1 - (absencesNonJustifiees / joursOuvrables));
                break;
            default:
                salaireCalcule = salaireBase;
        }
        return Math.max(0, salaireCalcule); // Ne pas avoir de salaire négatif
    }
    // Méthode pour créer un paiement avec calcul automatique du salaire
    async createWithCalculatedSalary(employeId, startDate, endDate, description) {
        const montant = await this.calculateSalary(employeId, startDate, endDate);
        return paiementRepo.create({
            employeId,
            montant,
            description: description || `Paiement du ${startDate.toISOString().split('T')[0]} au ${endDate.toISOString().split('T')[0]}`
        });
    }
    // Méthode pour récupérer les statistiques mensuelles des paiements
    async getMonthlyPaiementStats(entrepriseId, year) {
        const stats = [];
        for (let month = 1; month <= 12; month++) {
            const startDate = new Date(year, month - 1, 1);
            const endDate = new Date(year, month, 0); // Dernier jour du mois
            const paiements = await paiementRepo.findByEntrepriseIdAndDateRange(entrepriseId, startDate, endDate);
            const totalMontant = paiements.reduce((sum, p) => sum + p.montant, 0);
            const nombrePaiements = paiements.length;
            stats.push({
                month,
                totalMontant,
                nombrePaiements
            });
        }
        return stats;
    }
    // Nouvelles méthodes utilitaires
    async getJoursFeries(startDate, endDate) {
        // Pour l'instant, retourner un tableau vide. Peut être implémenté plus tard avec la logique des jours fériés.
        return [];
    }
    getJoursOuvrables(debut, fin, joursFeries) {
        let count = 0;
        const current = new Date(debut);
        while (current <= fin) {
            // Exclure weekends et jours fériés
            if (current.getDay() !== 0 && !joursFeries.some(j => j.getTime() === current.getTime())) {
                count++;
            }
            current.setDate(current.getDate() + 1);
        }
        return count;
    }
}
//# sourceMappingURL=PaiementService.js.map