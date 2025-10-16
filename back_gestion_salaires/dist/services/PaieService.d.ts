import { Paie, ModePaiement } from "@prisma/client";
interface PaginatedResult<T> {
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}
export declare class PaieService {
    getAll(entrepriseId?: number): Promise<Paie[]>;
    getAllPaginated(entrepriseId: number, page?: number, limit?: number): Promise<PaginatedResult<Paie>>;
    getById(id: number): Promise<Paie | null>;
    getByCycleId(cycleId: number): Promise<Paie[]>;
    getByEmployeId(employeId: number): Promise<Paie[]>;
    /**
     * Crée un cycle de paie avec le statut EN_COURS
     */
    creerCyclePaie(data: {
        nom: string;
        dateDebut: Date;
        dateFin: Date;
        entrepriseId: number;
        createdBy: number;
    }): Promise<any>;
    /**
     * Calcule les paies pour tous les employés d'un cycle
     */
    calculerPaies(cycleId: number): Promise<Paie[]>;
    /**
     * Calcule la paie d'un employé pour une période donnée
     */
    private calculerPaieEmploye;
    /**
     * Calcule le nombre de jours ouvrables entre deux dates
     */
    private calculerJoursOuvrables;
    /**
     * Effectue un paiement pour une paie
     */
    effectuerPaiement(data: {
        paieId: number;
        caissierId: number;
        modePaiement: ModePaiement;
        montant: number;
        commentaires?: string;
    }): Promise<any>;
    /**
     * Obtient les statistiques des paies d'un cycle
     */
    getStatsCycle(cycleId: number): Promise<{
        totalBrut: number;
        totalRetenues: number;
        totalNet: number;
        nombrePaies: number;
        nombrePayees: number;
    }>;
    /**
     * Obtient les paies non payées d'un cycle
     */
    getPaiesNonPayees(cycleId: number): Promise<Paie[]>;
    /**
     * Obtient les paies payées d'un cycle
     */
    getPaiesPayees(cycleId: number): Promise<Paie[]>;
}
export {};
//# sourceMappingURL=PaieService.d.ts.map