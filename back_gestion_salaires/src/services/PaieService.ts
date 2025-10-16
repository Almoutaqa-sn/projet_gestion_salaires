import { PaieRepository } from "../repositories/PaieRepository.js";
import { PaiementPaieRepository } from "../repositories/PaiementPaieRepository.js";
import { AttendanceRepository } from "../repositories/AttendanceRepository.js";
import { Paie, PaieStatus, TypeContrat, ModePaiement, PaiementStatus } from "@prisma/client";

interface PaginatedResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface PaieCalculation {
  employeId: number;
  salaireBrut: number;
  nombreAbsences: number;
  retenues: number;
  salaireNet: number;
}

const paieRepo = new PaieRepository();
const paiementPaieRepo = new PaiementPaieRepository();
const attendanceRepo = new AttendanceRepository();

export class PaieService {
  async getAll(entrepriseId?: number): Promise<Paie[]> {
    // Pour l'instant, retourner toutes les paies
    // TODO: Filtrer par entreprise si nécessaire
    return paieRepo.findAll();
  }

  async getAllPaginated(entrepriseId: number, page: number = 1, limit: number = 10): Promise<PaginatedResult<Paie>> {
    // TODO: Implémenter la pagination filtrée par entreprise
    const allPaies = await this.getAll(entrepriseId);
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;

    return {
      data: allPaies.slice(startIndex, endIndex),
      pagination: {
        page,
        limit,
        total: allPaies.length,
        totalPages: Math.ceil(allPaies.length / limit)
      }
    };
  }

  async getById(id: number): Promise<Paie | null> {
    return paieRepo.findById(id);
  }

  async getByCycleId(cycleId: number): Promise<Paie[]> {
    return paieRepo.findByCycleId(cycleId);
  }

  async getByEmployeId(employeId: number): Promise<Paie[]> {
    return paieRepo.findByEmployeId(employeId);
  }

  /**
   * Crée un cycle de paie avec le statut EN_COURS
   */
  async creerCyclePaie(data: {
    nom: string;
    dateDebut: Date;
    dateFin: Date;
    entrepriseId: number;
    createdBy: number;
  }): Promise<any> {
    // TODO: Créer le cycle via PayrollCycleService
    // Pour l'instant, retourner un objet mock
    return {
      id: Date.now(), // Mock ID
      ...data,
      statut: 'EN_COURS',
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  /**
   * Calcule les paies pour tous les employés d'un cycle
   */
  async calculerPaies(cycleId: number): Promise<Paie[]> {
    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();

    // Récupérer le cycle
    const cycle = await prisma.payrollCycle.findUnique({
      where: { id: cycleId },
      include: { entreprise: { include: { employes: true } } }
    });

    if (!cycle) {
      throw new Error("Cycle de paie non trouvé");
    }

    const paies: Paie[] = [];

    // Pour chaque employé de l'entreprise
    for (const employe of cycle.entreprise.employes) {
      try {
        // Calculer la paie pour cet employé
        const calculation = await this.calculerPaieEmploye(employe.id, cycle.dateDebut, cycle.dateFin);

        // Créer la paie en base
        const paie = await paieRepo.create({
          employeId: employe.id,
          cycleId: cycleId,
          salaireBrut: calculation.salaireBrut,
          retenues: calculation.retenues,
          salaireNet: calculation.salaireNet,
          nombreAbsences: calculation.nombreAbsences
        });

        paies.push(paie);
      } catch (error) {
        console.error(`Erreur calcul paie pour employé ${employe.id}:`, error);
        // Continuer avec les autres employés
      }
    }

    return paies;
  }

  /**
   * Calcule la paie d'un employé pour une période donnée
   */
  private async calculerPaieEmploye(
    employeId: number,
    dateDebut: Date,
    dateFin: Date
  ): Promise<PaieCalculation> {
    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();

    // Récupérer l'employé avec son type de contrat
    const employe = await prisma.employe.findUnique({
      where: { id: employeId },
      include: { entreprise: { include: { configuration: true } } }
    });

    if (!employe) {
      throw new Error("Employé non trouvé");
    }

    // Compter les absences sur la période
    const attendances = await attendanceRepo.findByEmployeIdAndDateRange(employeId, dateDebut, dateFin);
    const nombreAbsences = attendances.filter(a => !a.present && !a.justifie).length;

    const salaireBase = employe.salaire;
    const typeContrat = employe.typeContrat;
    const config = employe.entreprise.configuration;

    let salaireBrut = salaireBase;
    let retenues = 0;

    // Calcul selon le type de contrat
    switch (typeContrat) {
      case TypeContrat.JOURNALIER:
        // Pour journalier : salaire basé sur les jours travaillés
        const joursOuvrables = this.calculerJoursOuvrables(dateDebut, dateFin);
        const joursTravailles = attendances.filter(a => a.present).length;
        salaireBrut = (salaireBase / joursOuvrables) * joursTravailles;
        break;

      case TypeContrat.HEBDOMADAIRE:
        // Pour hebdomadaire : déduction pour absences non justifiées
        const semainesAbsence = Math.ceil(nombreAbsences / 7); // Approximation
        salaireBrut = salaireBase - (semainesAbsence * (salaireBase / 4)); // Déduction par semaine
        break;

      case TypeContrat.MENSUEL:
        // Pour mensuel : déduction proportionnelle aux absences
        const joursDansLeMois = this.calculerJoursOuvrables(dateDebut, dateFin);
        const tauxAbsence = nombreAbsences / joursDansLeMois;
        salaireBrut = salaireBase * (1 - tauxAbsence);
        break;
    }

    // Calcul des retenues (exemple simple : 5% pour les charges sociales)
    // TODO: Adapter selon les règles fiscales locales
    retenues = salaireBrut * 0.05;

    // Salaire net = salaire brut - retenues
    const salaireNet = salaireBrut - retenues;

    return {
      employeId,
      salaireBrut: Math.max(0, salaireBrut), // Pas de salaire négatif
      nombreAbsences,
      retenues,
      salaireNet: Math.max(0, salaireNet)
    };
  }

  /**
   * Calcule le nombre de jours ouvrables entre deux dates
   */
  private calculerJoursOuvrables(dateDebut: Date, dateFin: Date): number {
    let count = 0;
    const current = new Date(dateDebut);

    while (current <= dateFin) {
      // Exclure les weekends (0 = dimanche, 6 = samedi)
      if (current.getDay() !== 0 && current.getDay() !== 6) {
        count++;
      }
      current.setDate(current.getDate() + 1);
    }

    return count;
  }

  /**
   * Effectue un paiement pour une paie
   */
  async effectuerPaiement(data: {
    paieId: number;
    caissierId: number;
    modePaiement: ModePaiement;
    montant: number;
    commentaires?: string;
  }): Promise<any> {
    const paie = await this.getById(data.paieId);
    if (!paie) {
      throw new Error("Paie non trouvée");
    }

    if (paie.statut === PaieStatus.PAYEE) {
      throw new Error("Cette paie a déjà été entièrement payée");
    }

    // Créer le paiement
    const paiement = await paiementPaieRepo.create({
      paieId: data.paieId,
      caissierId: data.caissierId,
      modePaiement: data.modePaiement,
      montant: data.montant,
      commentaires: data.commentaires || undefined
    });

    // Vérifier si la paie est maintenant entièrement payée
    const totalPaye = await paiementPaieRepo.getTotalPaidForPaie(data.paieId);
    if (totalPaye >= paie.salaireNet) {
      // Marquer la paie comme payée
      await paieRepo.update(paie.id, { statut: PaieStatus.PAYEE });
    }

    return paiement;
  }

  /**
   * Obtient les statistiques des paies d'un cycle
   */
  async getStatsCycle(cycleId: number): Promise<{
    totalBrut: number;
    totalRetenues: number;
    totalNet: number;
    nombrePaies: number;
    nombrePayees: number;
  }> {
    return paieRepo.getCycleStats(cycleId);
  }

  /**
   * Obtient les paies non payées d'un cycle
   */
  async getPaiesNonPayees(cycleId: number): Promise<Paie[]> {
    return paieRepo.findUnpaidPaies(cycleId);
  }

  /**
   * Obtient les paies payées d'un cycle
   */
  async getPaiesPayees(cycleId: number): Promise<Paie[]> {
    return paieRepo.findPaidPaies(cycleId);
  }
}