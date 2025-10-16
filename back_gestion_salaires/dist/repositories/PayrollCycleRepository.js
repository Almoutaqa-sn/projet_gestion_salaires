import { PrismaClient, PayrollStatus } from "@prisma/client";
const prisma = new PrismaClient();
export class PayrollCycleRepository {
    async findAll() {
        return prisma.payrollCycle.findMany({
            include: {
                entreprise: true,
                paies: {
                    include: {
                        employe: true,
                        paiements: {
                            include: { caissier: true }
                        }
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
    }
    async findById(id) {
        return prisma.payrollCycle.findUnique({
            where: { id },
            include: {
                entreprise: true,
                paies: {
                    include: {
                        employe: true,
                        paiements: {
                            include: { caissier: true }
                        }
                    }
                }
            }
        });
    }
    async findByEntrepriseId(entrepriseId) {
        return prisma.payrollCycle.findMany({
            where: { entrepriseId },
            include: {
                entreprise: true,
                paies: {
                    include: {
                        employe: true,
                        paiements: {
                            include: { caissier: true }
                        }
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
    }
    async findByEntrepriseIdPaginated(entrepriseId, skip, take) {
        return prisma.payrollCycle.findMany({
            where: { entrepriseId },
            include: {
                entreprise: true,
                paies: {
                    include: {
                        employe: true,
                        paiements: {
                            include: { caissier: true }
                        }
                    }
                }
            },
            orderBy: { createdAt: 'desc' },
            skip,
            take
        });
    }
    async countByEntrepriseId(entrepriseId) {
        return prisma.payrollCycle.count({
            where: { entrepriseId }
        });
    }
    async create(data) {
        return prisma.payrollCycle.create({
            data,
            include: {
                entreprise: true,
                paies: {
                    include: {
                        employe: true,
                        paiements: {
                            include: { caissier: true }
                        }
                    }
                }
            }
        });
    }
    async update(id, data) {
        return prisma.payrollCycle.update({
            where: { id },
            data,
            include: {
                entreprise: true,
                paies: {
                    include: {
                        employe: true,
                        paiements: {
                            include: { caissier: true }
                        }
                    }
                }
            }
        });
    }
    async delete(id) {
        return prisma.payrollCycle.delete({
            where: { id }
        });
    }
    async findActiveCycles(entrepriseId) {
        return prisma.payrollCycle.findMany({
            where: {
                entrepriseId,
                statut: {
                    in: [PayrollStatus.BROUILLON, PayrollStatus.CALCULE, PayrollStatus.APPROUVE]
                }
            },
            include: {
                entreprise: true,
                paies: {
                    include: {
                        employe: true,
                        paiements: {
                            include: { caissier: true }
                        }
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
    }
    async calculateCycleTotals(cycleId) {
        const paies = await prisma.paie.findMany({
            where: { cycleId },
            include: { paiements: true }
        });
        const totalMontant = paies.reduce((sum, paie) => sum + paie.salaireNet, 0);
        const nombreEmployes = paies.length;
        return { totalMontant, nombreEmployes };
    }
}
//# sourceMappingURL=PayrollCycleRepository.js.map