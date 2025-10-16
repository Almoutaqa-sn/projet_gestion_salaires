import { Entreprise } from "@prisma/client";
import { IRepository } from './IRepository.js';
export declare class EntrepriseRepository implements IRepository<Entreprise> {
    findByName(nom: string): Promise<{
        id: number;
        nom: string;
        adresse: string | null;
        telephone: string | null;
        secteur: string | null;
        devise: string;
        logo: string | null;
        createdById: number | null;
        createdAt: Date;
        updatedAt: Date;
    } | null>;
    findAll(): Promise<Entreprise[]>;
    findAllPaginated(skip: number, take: number): Promise<Entreprise[]>;
    count(): Promise<number>;
    findAllPaginatedByCreator(createdById: number, skip: number, take: number): Promise<Entreprise[]>;
    countByCreator(createdById: number): Promise<number>;
    findAllPaginatedByIds(ids: number[], skip: number, take: number): Promise<Entreprise[]>;
    countByIds(ids: number[]): Promise<number>;
    findById(id: number): Promise<Entreprise | null>;
    create(data: Omit<Entreprise, "id">): Promise<Entreprise>;
    update(id: number, data: Partial<Entreprise>): Promise<Entreprise | null>;
    delete(id: number): Promise<void>;
}
//# sourceMappingURL=EntrepriseRepository.d.ts.map