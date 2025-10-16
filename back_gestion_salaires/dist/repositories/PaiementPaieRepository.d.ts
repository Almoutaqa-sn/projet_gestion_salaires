import { PaiementPaie, ModePaiement } from "@prisma/client";
export declare class PaiementPaieRepository {
    findAll(): Promise<PaiementPaie[]>;
    findById(id: number): Promise<PaiementPaie | null>;
    findByPaieId(paieId: number): Promise<PaiementPaie[]>;
    findByCaissierId(caissierId: number): Promise<PaiementPaie[]>;
    create(data: {
        paieId: number;
        caissierId: number;
        modePaiement: ModePaiement;
        montant: number;
        commentaires?: string;
    }): Promise<PaiementPaie>;
    update(id: number, data: Partial<PaiementPaie>): Promise<PaiementPaie>;
    delete(id: number): Promise<PaiementPaie>;
    findByDateRange(startDate: Date, endDate: Date): Promise<PaiementPaie[]>;
    getStatsByCaissier(caissierId: number, startDate?: Date, endDate?: Date): Promise<{
        totalMontant: number;
        nombrePaiements: number;
        paiementsParMode: Record<ModePaiement, number>;
    }>;
    getTotalPaidForPaie(paieId: number): Promise<number>;
}
//# sourceMappingURL=PaiementPaieRepository.d.ts.map