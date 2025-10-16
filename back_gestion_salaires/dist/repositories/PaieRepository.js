import { PrismaClient, PaieStatus } from "@prisma/client";
const prisma = new PrismaClient();
export class PaieRepository {
    async findAll() {
        return prisma.paie.findMany({
            include: {
                employe: true,
                cycle: true,
                paiements: {
                    include: { caissier: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
    }
    async findById(id) {
        return prisma.paie.findUnique({
            where: { id },
            include: {
                employe: true,
                cycle: true,
                paiements: {
                    include: { caissier: true }
                }
            }
        });
    }
    async findByCycleId(cycleId) {
        return prisma.paie.findMany({
            where: { cycleId },
            include: {
                employe: true,
                cycle: true,
                paiements: {
                    include: { caissier: true }
                }
            },
            orderBy: { employe: { nom: 'asc' } }
        });
    }
    async findByEmployeId(employeId) {
        return prisma.paie.findMany({
            where: { employeId },
            include: {
                employe: true,
                cycle: true,
                paiements: {
                    include: { caissier: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
    }
    async create(data) {
        return prisma.paie.create({
            data,
            include: {
                employe: true,
                cycle: true,
                paiements: {
                    include: { caissier: true }
                }
            }
        });
    }
    async update(id, data) {
        return prisma.paie.update({
            where: { id },
            data,
            include: {
                employe: true,
                cycle: true,
                paiements: {
                    include: { caissier: true }
                }
            }
        });
    }
    async delete(id) {
        return prisma.paie.delete({
            where: { id }
        });
    }
    async findUnpaidPaies(cycleId) {
        return prisma.paie.findMany({
            where: {
                cycleId,
                statut: PaieStatus.EN_ATTENTE
            },
            include: {
                employe: true,
                cycle: true,
                paiements: {
                    include: { caissier: true }
                }
            }
        });
    }
    async findPaidPaies(cycleId) {
        return prisma.paie.findMany({
            where: {
                cycleId,
                statut: PaieStatus.PAYEE
            },
            include: {
                employe: true,
                cycle: true,
                paiements: {
                    include: { caissier: true }
                }
            }
        });
    }
    async getCycleStats(cycleId) {
        const paies = await prisma.paie.findMany({
            where: { cycleId }
        });
        const stats = paies.reduce((acc, paie) => ({
            totalBrut: acc.totalBrut + paie.salaireBrut,
            totalRetenues: acc.totalRetenues + paie.retenues,
            totalNet: acc.totalNet + paie.salaireNet,
            nombrePaies: acc.nombrePaies + 1,
            nombrePayees: acc.nombrePayees + (paie.statut === PaieStatus.PAYEE ? 1 : 0)
        }), { totalBrut: 0, totalRetenues: 0, totalNet: 0, nombrePaies: 0, nombrePayees: 0 });
        return stats;
    }
}
//# sourceMappingURL=PaieRepository.js.map