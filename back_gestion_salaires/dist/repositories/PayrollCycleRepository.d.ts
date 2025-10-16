import { PayrollCycle } from "@prisma/client";
export declare class PayrollCycleRepository {
    findAll(): Promise<PayrollCycle[]>;
    findById(id: number): Promise<PayrollCycle | null>;
    findByEntrepriseId(entrepriseId: number): Promise<PayrollCycle[]>;
    findByEntrepriseIdPaginated(entrepriseId: number, skip: number, take: number): Promise<PayrollCycle[]>;
    countByEntrepriseId(entrepriseId: number): Promise<number>;
    create(data: {
        entrepriseId: number;
        nom: string;
        dateDebut: Date;
        dateFin: Date;
        createdBy: number;
        commentaires?: string;
    }): Promise<PayrollCycle>;
    update(id: number, data: Partial<PayrollCycle>): Promise<PayrollCycle>;
    delete(id: number): Promise<PayrollCycle>;
    findActiveCycles(entrepriseId: number): Promise<PayrollCycle[]>;
    calculateCycleTotals(cycleId: number): Promise<{
        totalMontant: number;
        nombreEmployes: number;
    }>;
}
//# sourceMappingURL=PayrollCycleRepository.d.ts.map