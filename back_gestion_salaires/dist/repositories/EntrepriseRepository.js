import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
export class EntrepriseRepository {
    findByName(nom) {
        throw new Error("Method not implemented.");
    }
    async findAll() {
        return prisma.entreprise.findMany();
    }
    async findAllPaginated(skip, take) {
        return prisma.entreprise.findMany({
            skip,
            take,
            orderBy: { id: 'asc' }
        });
    }
    async count() {
        return prisma.entreprise.count();
    }
    async findAllPaginatedByCreator(createdById, skip, take) {
        return prisma.entreprise.findMany({
            where: { createdById },
            skip,
            take,
            orderBy: { id: 'asc' }
        });
    }
    async countByCreator(createdById) {
        return prisma.entreprise.count({ where: { createdById } });
    }
    async findAllPaginatedByIds(ids, skip, take) {
        return prisma.entreprise.findMany({
            where: { id: { in: ids } },
            skip,
            take,
            orderBy: { id: 'asc' }
        });
    }
    async countByIds(ids) {
        return prisma.entreprise.count({ where: { id: { in: ids } } });
    }
    async findById(id) {
        return prisma.entreprise.findUnique({ where: { id } });
    }
    async create(data) {
        return prisma.entreprise.create({ data });
    }
    async update(id, data) {
        return prisma.entreprise.update({ where: { id }, data }).catch(() => null);
    }
    async delete(id) {
        await prisma.entreprise.delete({ where: { id } });
    }
}
//# sourceMappingURL=EntrepriseRepository.js.map