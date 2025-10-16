import { PayrollCycleRepository } from "../repositories/PayrollCycleRepository.js";
import { PaiementService } from "./PaiementService.js";
import { PayrollStatus } from "@prisma/client";
const payrollCycleRepo = new PayrollCycleRepository();
const paiementService = new PaiementService();
export class PayrollCycleService {
    async getAll(entrepriseId) {
        if (entrepriseId) {
            return payrollCycleRepo.findByEntrepriseId(entrepriseId);
        }
        return payrollCycleRepo.findAll();
    }
    async getAllPaginated(entrepriseId, page = 1, limit = 10) {
        const skip = (page - 1) * limit;
        const [data, total] = await Promise.all([
            payrollCycleRepo.findByEntrepriseIdPaginated(entrepriseId, skip, limit),
            payrollCycleRepo.countByEntrepriseId(entrepriseId)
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
        return payrollCycleRepo.findById(id);
    }
    async create(data) {
        return payrollCycleRepo.create(data);
    }
    async update(id, data) {
        return payrollCycleRepo.update(id, data);
    }
    async delete(id) {
        return payrollCycleRepo.delete(id);
    }
    async getActiveCycles(entrepriseId) {
        return payrollCycleRepo.findActiveCycles(entrepriseId);
    }
    // Calculer les salaires pour tous les employés d'un cycle
    async calculatePayrollCycle(cycleId) {
        const cycle = await this.getById(cycleId);
        if (!cycle)
            throw new Error("Cycle de paie non trouvé");
        const { PrismaClient } = await import('@prisma/client');
        const prisma = new PrismaClient();
        // Récupérer tous les employés de l'entreprise
        const employes = await prisma.employe.findMany({
            where: { entrepriseId: cycle.entrepriseId }
        });
        const calculations = [];
        for (const employe of employes) {
            try {
                const montant = await paiementService.calculateSalary(employe.id, cycle.dateDebut, cycle.dateFin);
                calculations.push({
                    employeId: employe.id,
                    employe,
                    montant,
                    description: `Paiement ${cycle.nom} - ${employe.typeContrat.toLowerCase()}`
                });
            }
            catch (error) {
                console.error(`Erreur calcul salaire pour ${employe.prenom} ${employe.nom}:`, error);
                // En cas d'erreur, on peut soit ignorer l'employé, soit mettre un salaire de 0
                calculations.push({
                    employeId: employe.id,
                    employe,
                    montant: 0,
                    description: `Erreur de calcul - ${cycle.nom}`
                });
            }
        }
        return calculations;
    }
    // Générer les paiements pour un cycle calculé
    async generatePaymentsForCycle(cycleId, calculations) {
        const cycle = await this.getById(cycleId);
        if (!cycle)
            throw new Error("Cycle de paie non trouvé");
        if (cycle.statut !== PayrollStatus.APPROUVE) {
            throw new Error("Le cycle doit être approuvé avant de générer les paiements");
        }
        const { PrismaClient } = await import('@prisma/client');
        const prisma = new PrismaClient();
        // Créer les paiements en transaction
        await prisma.$transaction(async (tx) => {
            for (const calc of calculations) {
                if (calc.montant > 0) { // Ne créer que les paiements avec un montant positif
                    await tx.paiement.create({
                        data: {
                            montant: calc.montant,
                            employeId: calc.employeId,
                            description: calc.description,
                            payrollCycleId: cycleId,
                            date: new Date()
                        }
                    });
                }
            }
        });
        // Mettre à jour le statut du cycle
        const updatedCycle = await this.update(cycleId, {
            statut: PayrollStatus.TRAITE,
            processedAt: new Date()
        });
        return updatedCycle;
    }
    // Approuver un cycle de paie
    async approveCycle(cycleId, approvedBy) {
        const cycle = await this.getById(cycleId);
        if (!cycle)
            throw new Error("Cycle de paie non trouvé");
        if (cycle.statut !== PayrollStatus.CALCULE) {
            throw new Error("Seuls les cycles calculés peuvent être approuvés");
        }
        return this.update(cycleId, {
            statut: PayrollStatus.APPROUVE,
            approvedBy,
            approvedAt: new Date()
        });
    }
    // Annuler un cycle de paie
    async cancelCycle(cycleId) {
        const cycle = await this.getById(cycleId);
        if (!cycle)
            throw new Error("Cycle de paie non trouvé");
        if (cycle.statut === PayrollStatus.TRAITE) {
            throw new Error("Impossible d'annuler un cycle déjà traité");
        }
        return this.update(cycleId, {
            statut: PayrollStatus.ANNULE
        });
    }
    // Obtenir les statistiques d'un cycle
    async getCycleStats(cycleId) {
        const cycle = await this.getById(cycleId);
        if (!cycle)
            throw new Error("Cycle de paie non trouvé");
        const { totalMontant, nombreEmployes } = await payrollCycleRepo.calculateCycleTotals(cycleId);
        // Compter les paiements directement depuis la base
        const { PrismaClient } = await import('@prisma/client');
        const prisma = new PrismaClient();
        const nombrePaiements = await prisma.paiement.count({
            where: { payrollCycleId: cycleId }
        });
        return {
            totalMontant,
            nombreEmployes,
            nombrePaiements,
            statut: cycle.statut
        };
    }
    // Calculer et mettre à jour les totaux d'un cycle
    async updateCycleTotals(cycleId) {
        const { totalMontant, nombreEmployes } = await payrollCycleRepo.calculateCycleTotals(cycleId);
        return this.update(cycleId, {
            totalMontant,
            nombreEmployes
        });
    }
}
//# sourceMappingURL=PayrollCycleService.js.map