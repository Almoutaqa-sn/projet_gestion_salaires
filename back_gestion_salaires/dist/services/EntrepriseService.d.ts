import { Entreprise } from "@prisma/client";
interface PaginatedResult<T> {
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}
interface CreateEntrepriseWithAdminData {
    nom: string;
    adresse?: string;
    telephone?: string;
    secteur?: string;
    devise?: string;
    logo?: string;
    createdById?: number;
    admin: {
        nom: string;
        email: string;
        password: string;
    };
}
export declare class EntrepriseService {
    private repo;
    getAll(): Promise<Entreprise[]>;
    getAllPaginated(page?: number, limit?: number): Promise<PaginatedResult<Entreprise>>;
    getById(id: number): Promise<Entreprise>;
    getByNom(nom: string): Promise<Entreprise | null>;
    create(data: CreateEntrepriseWithAdminData): Promise<Entreprise>;
    update(id: number, data: Partial<Entreprise>): Promise<Entreprise | null>;
    delete(id: number): Promise<void>;
    getAllPaginatedByCreator(createdById: number, page?: number, limit?: number): Promise<PaginatedResult<Entreprise>>;
    getAllPaginatedByIds(ids: number[], page?: number, limit?: number): Promise<PaginatedResult<Entreprise>>;
}
export {};
//# sourceMappingURL=EntrepriseService.d.ts.map