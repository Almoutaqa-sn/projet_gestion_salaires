import { PrismaClient, PaiementStatus } from "@prisma/client";
const prisma = new PrismaClient();
export class PaiementPaieRepository {
    async findAll() {
        return prisma.paiementPaie.findMany({
            include: {
                paie: {
                    include: {
                        employe: true,
                        cycle: true
                    }
                },
                caissier: true
            },
            orderBy: { createdAt: 'desc' }
        });
    }
    async findById(id) {
        return prisma.paiementPaie.findUnique({
            where: { id },
            include: {
                paie: {
                    include: {
                        employe: true,
                        cycle: true
                    }
                },
                caissier: true
            }
        });
    }
    async findByPaieId(paieId) {
        return prisma.paiementPaie.findMany({
            where: { paieId },
            include: {
                paie: {
                    include: {
                        employe: true,
                        cycle: true
                    }
                },
                caissier: true
            },
            orderBy: { createdAt: 'desc' }
        });
    }
    async findByCaissierId(caissierId) {
        return prisma.paiementPaie.findMany({
            where: { caissierId },
            include: {
                paie: {
                    include: {
                        employe: true,
                        cycle: true
                    }
                },
                caissier: true
            },
            orderBy: { createdAt: 'desc' }
        });
    }
    async create(data) {
        return prisma.paiementPaie.create({
            data,
            include: {
                paie: {
                    include: {
                        employe: true,
                        cycle: true
                    }
                },
                caissier: true
            }
        });
    }
    async update(id, data) {
        return prisma.paiementPaie.update({
            where: { id },
            data,
            include: {
                paie: {
                    include: {
                        employe: true,
                        cycle: true
                    }
                },
                caissier: true
            }
        });
    }
    async delete(id) {
        return prisma.paiementPaie.delete({
            where: { id }
        });
    }
    async findByDateRange(startDate, endDate) {
        return prisma.paiementPaie.findMany({
            where: {
                datePaiement: {
                    gte: startDate,
                    lte: endDate
                }
            },
            include: {
                paie: {
                    include: {
                        employe: true,
                        cycle: true
                    }
                },
                caissier: true
            },
            orderBy: { datePaiement: 'desc' }
        });
    }
    async getStatsByCaissier(caissierId, startDate, endDate) {
        const whereClause = { caissierId };
        if (startDate && endDate) {
            whereClause.datePaiement = {
                gte: startDate,
                lte: endDate
            };
        }
        const paiements = await prisma.paiementPaie.findMany({
            where: whereClause
        });
        const stats = paiements.reduce((acc, paiement) => {
            acc.totalMontant += paiement.montant;
            acc.nombrePaiements += 1;
            acc.paiementsParMode[paiement.modePaiement] =
                (acc.paiementsParMode[paiement.modePaiement] || 0) + 1;
            return acc;
        }, {
            totalMontant: 0,
            nombrePaiements: 0,
            paiementsParMode: {}
        });
        return stats;
    }
    async getTotalPaidForPaie(paieId) {
        const paiements = await prisma.paiementPaie.findMany({
            where: {
                paieId,
                statut: PaiementStatus.VALIDE
            }
        });
        return paiements.reduce((total, paiement) => total + paiement.montant, 0);
    }
}
//# sourceMappingURL=PaiementPaieRepository.js.map