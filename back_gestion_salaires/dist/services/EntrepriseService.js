import { EntrepriseRepository } from "../repositories/EntrepriseRepository.js";
import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcrypt";
const prisma = new PrismaClient();
export class EntrepriseService {
    repo = new EntrepriseRepository();
    async getAll() {
        return this.repo.findAll();
    }
    async getAllPaginated(page = 1, limit = 4) {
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
    async getById(id) {
        const entreprise = await this.repo.findById(id);
        if (!entreprise)
            throw new Error("Entreprise introuvable");
        return entreprise;
    }
    getByNom(nom) {
        return this.repo.findByName(nom);
    }
    async create(data) {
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
    async update(id, data) {
        return this.repo.update(id, data);
    }
    async delete(id) {
        return this.repo.delete(id);
    }
    async getAllPaginatedByCreator(createdById, page = 1, limit = 4) {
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
    async getAllPaginatedByIds(ids, page = 1, limit = 4) {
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
//# sourceMappingURL=EntrepriseService.js.map