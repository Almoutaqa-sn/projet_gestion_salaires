import { PrismaClient, Entreprise } from "@prisma/client";
import { IRepository } from './IRepository.js';

const prisma = new PrismaClient();

export class EntrepriseRepository implements IRepository<Entreprise> {
  findByName(nom: string): Promise<{ id: number; nom: string; adresse: string | null; telephone: string | null; secteur: string | null; devise: string; logo: string | null; createdById: number | null; createdAt: Date; updatedAt: Date; } | null> {
    throw new Error("Method not implemented.");
  }
  async findAll(): Promise<Entreprise[]> {
    return prisma.entreprise.findMany();
  }

  async findAllPaginated(skip: number, take: number): Promise<Entreprise[]> {
    return prisma.entreprise.findMany({
      skip,
      take,
      orderBy: { id: 'asc' }
    });
  }

  async count(): Promise<number> {
    return prisma.entreprise.count();
  }

  async findAllPaginatedByCreator(createdById: number, skip: number, take: number): Promise<Entreprise[]> {
    return prisma.entreprise.findMany({
      where: { createdById },
      skip,
      take,
      orderBy: { id: 'asc' }
    });
  }

  async countByCreator(createdById: number): Promise<number> {
    return prisma.entreprise.count({ where: { createdById } });
  }

  async findAllPaginatedByIds(ids: number[], skip: number, take: number): Promise<Entreprise[]> {
    return prisma.entreprise.findMany({
      where: { id: { in: ids } },
      skip,
      take,
      orderBy: { id: 'asc' }
    });
  }

  async countByIds(ids: number[]): Promise<number> {
    return prisma.entreprise.count({ where: { id: { in: ids } } });
  }

  async findById(id: number): Promise<Entreprise | null> {
    return prisma.entreprise.findUnique({ where: { id } });
  }

  async create(data: Omit<Entreprise, "id">): Promise<Entreprise> {
    return prisma.entreprise.create({ data });
  }

  async update(id: number, data: Partial<Entreprise>): Promise<Entreprise | null> {
    return prisma.entreprise.update({ where: { id }, data }).catch(() => null);
  }

  async delete(id: number): Promise<void> {
    await prisma.entreprise.delete({ where: { id } });
  }
}
