import { EmployeRepository } from "../repositories/EmployeRepository.js";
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

const employeRepo = new EmployeRepository();

export class EmployeService {
  async getAll(entrepriseId?: number): Promise<Employe[]> {
    if (entrepriseId) {
      return employeRepo.findByEntrepriseId(entrepriseId);
    }
    return employeRepo.findAll();
  }

  async getAllPaginated(entrepriseId: number, page: number = 1, limit: number = 4): Promise<PaginatedResult<Employe>> {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      employeRepo.findByEntrepriseIdPaginated(entrepriseId, skip, limit),
      employeRepo.countByEntrepriseId(entrepriseId)
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages
      }
    };
  }

  async getOne(id: number, entrepriseIds?: number[]): Promise<Employe | null> {
    const employe = await employeRepo.findById(id);
    if (!employe) throw new Error("Employé non trouvé");
    if (entrepriseIds && !entrepriseIds.includes(employe.entrepriseId)) {
      throw new Error("Accès non autorisé");
    }
    return employe;
  }

  async create(data: Omit<Employe, "id">): Promise<Employe> {
    return employeRepo.create(data);
  }

  async update(id: number, data: Partial<Employe>, entrepriseIds?: number[]): Promise<Employe> {
    const employe = await employeRepo.findById(id);
    if (!employe) throw new Error("Employé non trouvé");
    if (entrepriseIds && !entrepriseIds.includes(employe.entrepriseId)) {
      throw new Error("Accès non autorisé");
    }
    const updated = await employeRepo.update(id, data);
    if (!updated) throw new Error("Erreur lors de la mise à jour");
    return updated;
  }

  async delete(id: number, entrepriseIds?: number[]): Promise<void> {
    const employe = await employeRepo.findById(id);
    if (!employe) throw new Error("Employé non trouvé");
    if (entrepriseIds && !entrepriseIds.includes(employe.entrepriseId)) {
      throw new Error("Accès non autorisé");
    }
    await employeRepo.delete(id);
  }

  async searchByNameOrContract(entrepriseId: number, query: string): Promise<Employe[]> {
    return employeRepo.searchByNameOrContract(entrepriseId, query);
  }

  async getAllPaginatedByCreator(creatorId: number, page: number = 1, limit: number = 4): Promise<PaginatedResult<Employe>> {
    // First get entreprise ids created by the user
    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();
    const entreprises = await prisma.entreprise.findMany({
      where: { createdById: creatorId },
      select: { id: true }
    });
    const entrepriseIds = entreprises.map(e => e.id);

    if (entrepriseIds.length === 0) {
      return {
        data: [],
        pagination: {
          page,
          limit,
          total: 0,
          totalPages: 0
        }
      };
    }

    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      employeRepo.findByEntrepriseIdsPaginated(entrepriseIds, skip, limit),
      employeRepo.countByEntrepriseIds(entrepriseIds)
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages
      }
    };
  }
}

