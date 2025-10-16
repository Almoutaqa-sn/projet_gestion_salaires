import { Employe } from "@prisma/client";
interface PaginatedResult<T> {
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}
export declare class EmployeService {
    getAll(entrepriseId?: number): Promise<Employe[]>;
    getAllPaginated(entrepriseId: number, page?: number, limit?: number): Promise<PaginatedResult<Employe>>;
    getOne(id: number, entrepriseIds?: number[]): Promise<Employe | null>;
    create(data: Omit<Employe, "id">): Promise<Employe>;
    update(id: number, data: Partial<Employe>, entrepriseIds?: number[]): Promise<Employe>;
    delete(id: number, entrepriseIds?: number[]): Promise<void>;
    searchByNameOrContract(entrepriseId: number, query: string): Promise<Employe[]>;
    getAllPaginatedByCreator(creatorId: number, page?: number, limit?: number): Promise<PaginatedResult<Employe>>;
}
export {};
//# sourceMappingURL=EmployeService.d.ts.map