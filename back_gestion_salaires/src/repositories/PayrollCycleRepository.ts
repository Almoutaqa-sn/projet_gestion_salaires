import { PrismaClient, PayrollCycle, PayrollStatus } from "@prisma/client";

const prisma = new PrismaClient();

export class PayrollCycleRepository {
  async findAll(): Promise<PayrollCycle[]> {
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

  async findById(id: number): Promise<PayrollCycle | null> {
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

  async findByEntrepriseId(entrepriseId: number): Promise<PayrollCycle[]> {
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

  async findByEntrepriseIdPaginated(entrepriseId: number, skip: number, take: number): Promise<PayrollCycle[]> {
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

  async countByEntrepriseId(entrepriseId: number): Promise<number> {
    return prisma.payrollCycle.count({
      where: { entrepriseId }
    });
  }

  async create(data: {
    entrepriseId: number;
    nom: string;
    dateDebut: Date;
    dateFin: Date;
    createdBy: number;
    commentaires?: string;
  }): Promise<PayrollCycle> {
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

  async update(id: number, data: Partial<PayrollCycle>): Promise<PayrollCycle> {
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

  async delete(id: number): Promise<PayrollCycle> {
    return prisma.payrollCycle.delete({
      where: { id }
    });
  }

  async findActiveCycles(entrepriseId: number): Promise<PayrollCycle[]> {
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

  async calculateCycleTotals(cycleId: number): Promise<{ totalMontant: number; nombreEmployes: number }> {
    const paies = await prisma.paie.findMany({
      where: { cycleId },
      include: { paiements: true }
    });

    const totalMontant = paies.reduce((sum, paie) => sum + paie.salaireNet, 0);
    const nombreEmployes = paies.length;

    return { totalMontant, nombreEmployes };
  }
}