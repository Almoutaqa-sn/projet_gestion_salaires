import { Paiement } from "@prisma/client";
export declare class PaiementRepository {
    findAll(): Promise<Paiement[]>;
    findById(id: number): Promise<Paiement | null>;
    create(data: {
        montant: number;
        description?: string;
        employeId: number;
    }): Promise<Paiement>;
    findByEntrepriseId(entrepriseId: number): Promise<Paiement[]>;
    findByEntrepriseIds(entrepriseIds: number[]): Promise<Paiement[]>;
    findByEntrepriseIdPaginated(entrepriseId: number, skip: number, take: number): Promise<Paiement[]>;
    countByEntrepriseId(entrepriseId: number): Promise<number>;
    findByEntrepriseIdsPaginated(entrepriseIds: number[], skip: number, take: number): Promise<Paiement[]>;
    countByEntrepriseIds(entrepriseIds: number[]): Promise<number>;
    findByEmployeId(employeId: number): Promise<Paiement[]>;
    findByEntrepriseIdAndDateRange(entrepriseId: number, startDate: Date, endDate: Date): Promise<Paiement[]>;
}
//# sourceMappingURL=PaiementRepository.d.ts.map