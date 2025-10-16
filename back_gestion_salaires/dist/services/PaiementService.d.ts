import { Paiement } from "@prisma/client";
interface PaginatedResult<T> {
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}
export declare class PaiementService {
    getAll(entrepriseId?: number): Promise<Paiement[]>;
    getAllPaginated(entrepriseId: number, page?: number, limit?: number): Promise<PaginatedResult<Paiement>>;
    getAllPaginatedByCreator(creatorId: number, page?: number, limit?: number): Promise<PaginatedResult<Paiement>>;
    getById(id: number): Promise<Paiement | null>;
    getByEmployeId(employeId: number): Promise<Paiement[]>;
    create(data: Omit<Paiement, "id">): Promise<Paiement>;
    calculateSalary(employeId: number, startDate: Date, endDate: Date): Promise<number>;
    createWithCalculatedSalary(employeId: number, startDate: Date, endDate: Date, description?: string): Promise<Paiement>;
    getMonthlyPaiementStats(entrepriseId: number, year: number): Promise<{
        month: number;
        totalMontant: number;
        nombrePaiements: number;
    }[]>;
    private getJoursFeries;
    private getJoursOuvrables;
}
export {};
//# sourceMappingURL=PaiementService.d.ts.map