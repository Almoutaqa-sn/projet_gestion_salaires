import { EntrepriseRepository } from "../repositories/EntrepriseRepository.js";
import { Entreprise, PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcrypt";

interface PaginatedResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const prisma = new PrismaClient();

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

export class EntrepriseService {
  private repo = new EntrepriseRepository();

  async getAll(): Promise<Entreprise[]> {
    return this.repo.findAll();
  }

  async getAllPaginated(page: number = 1, limit: number = 4): Promise<PaginatedResult<Entreprise>> {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.repo.findAllPaginated(skip, limit),
      this.repo.count()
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

  async getById(id: number): Promise<Entreprise> {
    const entreprise = await this.repo.findById(id);
    if (!entreprise) throw new Error("Entreprise introuvable");
    return entreprise;
  }

  getByNom(nom: string): Promise<Entreprise | null> {
    return this.repo.findByName(nom);
  } 

  async create(data: CreateEntrepriseWithAdminData): Promise<Entreprise> {
    const { admin, createdById, ...entrepriseData } = data;
    const entrepriseDataWithCreator = createdById ? { ...entrepriseData, createdById } : entrepriseData;

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({ where: { email: admin.email } });
    if (existingUser) {
      throw new Error("Email déjà utilisé pour l'admin");
    }

    const hashedPassword = await bcrypt.hash(admin.password, 10);

    return prisma.$transaction(async (tx) => {
      const entreprise = await tx.entreprise.create({
        data: entrepriseDataWithCreator,
      });

      await tx.user.create({
        data: {
          nom: admin.nom,
          email: admin.email,
          password: hashedPassword,
          role: Role.ADMIN,
          entrepriseId: entreprise.id,
        },
      });

      return entreprise;
    });
  }

  async update(id: number, data: Partial<Entreprise>): Promise<Entreprise | null> {
    return this.repo.update(id, data);
  }

  async delete(id: number): Promise<void> {
    return this.repo.delete(id);
  }

  async getAllPaginatedByCreator(createdById: number, page: number = 1, limit: number = 4): Promise<PaginatedResult<Entreprise>> {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.repo.findAllPaginatedByCreator(createdById, skip, limit),
      this.repo.countByCreator(createdById)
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

  async getAllPaginatedByIds(ids: number[], page: number = 1, limit: number = 4): Promise<PaginatedResult<Entreprise>> {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.repo.findAllPaginatedByIds(ids, skip, limit),
      this.repo.countByIds(ids)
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
