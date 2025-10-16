import { PaiementRepository } from "../repositories/PaiementRepository.js";
import { AttendanceRepository } from "../repositories/AttendanceRepository.js";
import { Paiement, Employe, TypeContrat, Attendance } from "@prisma/client";

interface PaginatedResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const paiementRepo = new PaiementRepository();
const attendanceRepo = new AttendanceRepository();

export class PaiementService {
  async getAll(entrepriseId?: number): Promise<Paiement[]> {
    if (entrepriseId) {
      return paiementRepo.findByEntrepriseId(entrepriseId);
    }
    return paiementRepo.findAll();
  }

  async getAllPaginated(entrepriseId: number, page: number = 1, limit: number = 2): Promise<PaginatedResult<Paiement>> {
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

  async getAllPaginatedByCreator(creatorId: number, page: number = 1, limit: number = 2): Promise<PaginatedResult<Paiement>> {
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

  async getById(id: number): Promise<Paiement | null> {
    return paiementRepo.findById(id);
  }

  async getByEmployeId(employeId: number): Promise<Paiement[]> {
    return paiementRepo.findByEmployeId(employeId);
  }

  async create(data: Omit<Paiement, "id">): Promise<Paiement> {
    return paiementRepo.create({
      montant: data.montant,
      employeId: data.employeId,
      caissierId: data.caissierId || undefined,
      description: data.description || undefined
    } as any);
  }

  // Méthode pour calculer le salaire d'un employé sur une période
  async calculateSalary(employeId: number, startDate: Date, endDate: Date): Promise<number> {
    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();

    const employe = await prisma.employe.findUnique({
      where: { id: employeId },
      include: { entreprise: { include: { configuration: true } } }
    });

    if (!employe) throw new Error("Employé non trouvé");

    const salaireBase = employe.salaire;
    const typeContrat = employe.typeContrat;
    const config = employe.entreprise.configuration;
    const heuresParJour = config?.heuresParJour || 8;
    const joursParSemaine = config?.joursParSemaine || 6;

    // Récupérer les présences de l'employé sur la période
    const periodAttendances = await attendanceRepo.findByEmployeIdAndDateRange(employeId, startDate, endDate);

    // Calculer les absences non justifiées
    const absencesNonJustifiees = periodAttendances.filter((a: Attendance) => !a.present && !a.justifie).length;

    // Calculer les heures totales travaillées
    let totalHeures = 0;
    for (const attendance of periodAttendances) {
      if (attendance.present) {
        totalHeures += attendance.heuresTravaillees || 0;
      } else if (attendance.justifie && typeContrat !== TypeContrat.JOURNALIER) {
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
        const absencesJustifiees = periodAttendances.filter((a: Attendance) => !a.present && a.justifie).length;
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
  async createWithCalculatedSalary(employeId: number, startDate: Date, endDate: Date, description?: string): Promise<Paiement> {
    const montant = await this.calculateSalary(employeId, startDate, endDate);

    return paiementRepo.create({
      employeId,
      montant,
      description: description || `Paiement du ${startDate.toISOString().split('T')[0]} au ${endDate.toISOString().split('T')[0]}`
    });
  }

  // Méthode pour récupérer les statistiques mensuelles des paiements
  async getMonthlyPaiementStats(entrepriseId: number, year: number) {
    const stats = [];
    for (let month = 1; month <= 12; month++) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0); // Dernier jour du mois

      const paiements = await paiementRepo.findByEntrepriseIdAndDateRange(entrepriseId, startDate, endDate);
      const totalMontant = paiements.reduce((sum: number, p: Paiement) => sum + p.montant, 0);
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
  private async getJoursFeries(startDate: Date, endDate: Date): Promise<Date[]> {
    // Pour l'instant, retourner un tableau vide. Peut être implémenté plus tard avec la logique des jours fériés.
    return [];
  }

  private getJoursOuvrables(debut: Date, fin: Date, joursFeries: Date[]): number {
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