import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
export class EmployeRepository {
    async findAll() {
        return prisma.employe.findMany();
    }
    async findByEntrepriseId(entrepriseId) {
        return prisma.employe.findMany({
            where: { entrepriseId }
        });
    }
    async findByEntrepriseIdPaginated(entrepriseId, skip, take) {
        return prisma.employe.findMany({
            where: { entrepriseId },
            skip,
            take,
            orderBy: { id: 'asc' }
        });
    }
    async countByEntrepriseId(entrepriseId) {
        return prisma.employe.count({
            where: { entrepriseId }
        });
    }
    async findByEntrepriseIdsPaginated(entrepriseIds, skip, take) {
        return prisma.employe.findMany({
            where: { entrepriseId: { in: entrepriseIds } },
            skip,
            take,
            orderBy: { id: 'asc' }
        });
    }
    async countByEntrepriseIds(entrepriseIds) {
        return prisma.employe.count({
            where: { entrepriseId: { in: entrepriseIds } }
        });
    }
    async searchByNameOrContract(entrepriseId, query) {
        return prisma.employe.findMany({
            where: {
                entrepriseId,
                OR: [
                    { prenom: { contains: query } },
                    { nom: { contains: query } },
                    { typeContrat: query } // Assuming query could be contract type
                ]
            },
            take: 10 // Limit results
        });
    }
    async findById(id) {
        return prisma.employe.findUnique({ where: { id } });
    }
    async create(data) {
        return prisma.employe.create({ data });
    }
    async update(id, data) {
        try {
            return await prisma.employe.update({
                where: { id },
                data,
            });
        }
        catch (e) {
            return null; // Not found
        }
    }
    async delete(id) {
        try {
            await prisma.employe.delete({ where: { id } });
        }
        catch (e) {
            throw new Error("Employé non trouvé");
        }
    }
}
//# sourceMappingURL=EmployeRepository.js.map