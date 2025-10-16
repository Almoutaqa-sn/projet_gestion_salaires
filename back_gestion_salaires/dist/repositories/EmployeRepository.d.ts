import { Employe } from "@prisma/client";
import { IRepository } from "./IRepository.js";
export declare class EmployeRepository implements IRepository<Employe> {
    findAll(): Promise<Employe[]>;
    findByEntrepriseId(entrepriseId: number): Promise<Employe[]>;
    findByEntrepriseIdPaginated(entrepriseId: number, skip: number, take: number): Promise<Employe[]>;
    countByEntrepriseId(entrepriseId: number): Promise<number>;
    findByEntrepriseIdsPaginated(entrepriseIds: number[], skip: number, take: number): Promise<Employe[]>;
    countByEntrepriseIds(entrepriseIds: number[]): Promise<number>;
    searchByNameOrContract(entrepriseId: number, query: string): Promise<Employe[]>;
    findById(id: number): Promise<Employe | null>;
    create(data: Omit<Employe, "id">): Promise<Employe>;
    update(id: number, data: Partial<Employe>): Promise<Employe | null>;
    delete(id: number): Promise<void>;
}
//# sourceMappingURL=EmployeRepository.d.ts.map