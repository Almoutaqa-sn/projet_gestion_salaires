import { PayrollCycle, PayrollStatus, Employe } from "@prisma/client";
interface PaginatedResult<T> {
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}
interface PayrollCalculation {
    employeId: number;
    employe: Employe;
    montant: number;
    description: string;
}
export declare class PayrollCycleService {
    getAll(entrepriseId?: number): Promise<PayrollCycle[]>;
    getAllPaginated(entrepriseId: number, page?: number, limit?: number): Promise<PaginatedResult<PayrollCycle>>;
    getById(id: number): Promise<PayrollCycle | null>;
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
    getActiveCycles(entrepriseId: number): Promise<PayrollCycle[]>;
    calculatePayrollCycle(cycleId: number): Promise<PayrollCalculation[]>;
    generatePaymentsForCycle(cycleId: number, calculations: PayrollCalculation[]): Promise<PayrollCycle>;
    approveCycle(cycleId: number, approvedBy: number): Promise<PayrollCycle>;
    cancelCycle(cycleId: number): Promise<PayrollCycle>;
    getCycleStats(cycleId: number): Promise<{
        totalMontant: number;
        nombreEmployes: number;
        nombrePaiements: number;
        statut: PayrollStatus;
    }>;
    updateCycleTotals(cycleId: number): Promise<PayrollCycle>;
}
export {};
//# sourceMappingURL=PayrollCycleService.d.ts.map