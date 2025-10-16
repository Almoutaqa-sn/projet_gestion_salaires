import { PrismaClient, Employe } from "@prisma/client";
import { IRepository } from "./IRepository.js";

const prisma = new PrismaClient();

export class EmployeRepository implements IRepository<Employe> {
  async findAll(): Promise<Employe[]> {
    return prisma.employe.findMany();
  }

  async findByEntrepriseId(entrepriseId: number): Promise<Employe[]> {
    return prisma.employe.findMany({
      where: { entrepriseId }
    });
  }

  async findByEntrepriseIdPaginated(entrepriseId: number, skip: number, take: number): Promise<Employe[]> {
    return prisma.employe.findMany({
      where: { entrepriseId },
      skip,
      take,
      orderBy: { id: 'asc' }
    });
  }

  async countByEntrepriseId(entrepriseId: number): Promise<number> {
    return prisma.employe.count({
      where: { entrepriseId }
    });
  }

  async findByEntrepriseIdsPaginated(entrepriseIds: number[], skip: number, take: number): Promise<Employe[]> {
    return prisma.employe.findMany({
      where: { entrepriseId: { in: entrepriseIds } },
      skip,
      take,
      orderBy: { id: 'asc' }
    });
  }

  async countByEntrepriseIds(entrepriseIds: number[]): Promise<number> {
    return prisma.employe.count({
      where: { entrepriseId: { in: entrepriseIds } }
    });
  }

  async searchByNameOrContract(entrepriseId: number, query: string): Promise<Employe[]> {
    return prisma.employe.findMany({
      where: {
        entrepriseId,
        OR: [
          { prenom: { contains: query } },
          { nom: { contains: query } },
          { typeContrat: query as any } // Assuming query could be contract type
        ]
      },
      take: 10 // Limit results
    });
  }

  async findById(id: number): Promise<Employe | null> {
    return prisma.employe.findUnique({ where: { id } });
  }

  async create(data: Omit<Employe, "id">): Promise<Employe> {
    return prisma.employe.create({ data });
  }

  async update(id: number, data: Partial<Employe>): Promise<Employe | null> {
    try {
      return await prisma.employe.update({
        where: { id },
        data,
      });
    } catch (e) {
      return null; // Not found
    }
  }

  async delete(id: number): Promise<void> {
    try {
      await prisma.employe.delete({ where: { id } });
    } catch (e) {
      throw new Error("Employé non trouvé");
    }
  }
}
