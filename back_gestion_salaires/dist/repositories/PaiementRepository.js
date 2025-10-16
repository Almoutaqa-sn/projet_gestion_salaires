import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
export class PaiementRepository {
    async findAll() {
        return prisma.paiement.findMany({
            include: { employe: true, caissier: true },
        });
    }
    async findById(id) {
        return prisma.paiement.findUnique({
            where: { id },
            include: { employe: true, caissier: true },
        });
    }
    async create(data) {
        return prisma.paiement.create({ data });
    }
    async findByEntrepriseId(entrepriseId) {
        return prisma.paiement.findMany({
            where: {
                employe: {
                    entrepriseId
                }
            },
            include: { employe: true, caissier: true },
            orderBy: { createdAt: 'desc' }
        });
    }
    async findByEntrepriseIds(entrepriseIds) {
        return prisma.paiement.findMany({
            where: {
                employe: {
                    entrepriseId: { in: entrepriseIds }
                }
            },
            include: { employe: true, caissier: true },
            orderBy: { createdAt: 'desc' }
        });
    }
    async findByEntrepriseIdPaginated(entrepriseId, skip, take) {
        return prisma.paiement.findMany({
            where: {
                employe: {
                    entrepriseId
                }
            },
            include: { employe: true, caissier: true },
            orderBy: { createdAt: 'desc' },
            skip,
            take
        });
    }
    async countByEntrepriseId(entrepriseId) {
        return prisma.paiement.count({
            where: {
                employe: {
                    entrepriseId
                }
            }
        });
    }
    async findByEntrepriseIdsPaginated(entrepriseIds, skip, take) {
        return prisma.paiement.findMany({
            where: {
                employe: {
                    entrepriseId: { in: entrepriseIds }
                }
            },
            include: { employe: true, caissier: true },
            orderBy: { createdAt: 'desc' },
            skip,
            take
        });
    }
    async countByEntrepriseIds(entrepriseIds) {
        return prisma.paiement.count({
            where: {
                employe: {
                    entrepriseId: { in: entrepriseIds }
                }
            }
        });
    }
    async findByEmployeId(employeId) {
        return prisma.paiement.findMany({
            where: { employeId },
            include: { employe: true, caissier: true },
            orderBy: { createdAt: 'desc' }
        });
    }
    async findByEntrepriseIdAndDateRange(entrepriseId, startDate, endDate) {
        return prisma.paiement.findMany({
            where: {
                employe: {
                    entrepriseId
                },
                date: {
                    gte: startDate,
                    lte: endDate
                }
            },
            include: { employe: true, caissier: true },
            orderBy: { date: 'asc' }
        });
    }
}
//# sourceMappingURL=PaiementRepository.js.map