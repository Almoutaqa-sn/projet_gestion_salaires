import { EmployeRepository } from "../repositories/EmployeRepository.js";
const employeRepo = new EmployeRepository();
export class EmployeService {
    async getAll(entrepriseId) {
        if (entrepriseId) {
            return employeRepo.findByEntrepriseId(entrepriseId);
        }
        return employeRepo.findAll();
    }
    async getAllPaginated(entrepriseId, page = 1, limit = 4) {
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
    async getOne(id, entrepriseIds) {
        const employe = await employeRepo.findById(id);
        if (!employe)
            throw new Error("Employé non trouvé");
        if (entrepriseIds && !entrepriseIds.includes(employe.entrepriseId)) {
            throw new Error("Accès non autorisé");
        }
        return employe;
    }
    async create(data) {
        return employeRepo.create(data);
    }
    async update(id, data, entrepriseIds) {
        const employe = await employeRepo.findById(id);
        if (!employe)
            throw new Error("Employé non trouvé");
        if (entrepriseIds && !entrepriseIds.includes(employe.entrepriseId)) {
            throw new Error("Accès non autorisé");
        }
        const updated = await employeRepo.update(id, data);
        if (!updated)
            throw new Error("Erreur lors de la mise à jour");
        return updated;
    }
    async delete(id, entrepriseIds) {
        const employe = await employeRepo.findById(id);
        if (!employe)
            throw new Error("Employé non trouvé");
        if (entrepriseIds && !entrepriseIds.includes(employe.entrepriseId)) {
            throw new Error("Accès non autorisé");
        }
        await employeRepo.delete(id);
    }
    async searchByNameOrContract(entrepriseId, query) {
        return employeRepo.searchByNameOrContract(entrepriseId, query);
    }
    async getAllPaginatedByCreator(creatorId, page = 1, limit = 4) {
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
//# sourceMappingURL=EmployeService.js.map