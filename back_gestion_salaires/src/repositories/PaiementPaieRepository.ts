import { PrismaClient, PaiementPaie, PaiementStatus, ModePaiement } from "@prisma/client";

const prisma = new PrismaClient();

export class PaiementPaieRepository {
  async findAll(): Promise<PaiementPaie[]> {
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

  async findById(id: number): Promise<PaiementPaie | null> {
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

  async findByPaieId(paieId: number): Promise<PaiementPaie[]> {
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

  async findByCaissierId(caissierId: number): Promise<PaiementPaie[]> {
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

  async create(data: {
    paieId: number;
    caissierId: number;
    modePaiement: ModePaiement;
    montant: number;
    commentaires?: string;
  }): Promise<PaiementPaie> {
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

  async update(id: number, data: Partial<PaiementPaie>): Promise<PaiementPaie> {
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

  async delete(id: number): Promise<PaiementPaie> {
    return prisma.paiementPaie.delete({
      where: { id }
    });
  }

  async findByDateRange(startDate: Date, endDate: Date): Promise<PaiementPaie[]> {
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

  async getStatsByCaissier(caissierId: number, startDate?: Date, endDate?: Date): Promise<{
    totalMontant: number;
    nombrePaiements: number;
    paiementsParMode: Record<ModePaiement, number>;
  }> {
    const whereClause: any = { caissierId };
    if (startDate && endDate) {
      whereClause.datePaiement = {
        gte: startDate,
        lte: endDate
      };
    }

    const paiements = await prisma.paiementPaie.findMany({
      where: whereClause
    });

    const stats = paiements.reduce(
      (acc, paiement) => {
        acc.totalMontant += paiement.montant;
        acc.nombrePaiements += 1;
        acc.paiementsParMode[paiement.modePaiement] =
          (acc.paiementsParMode[paiement.modePaiement] || 0) + 1;
        return acc;
      },
      {
        totalMontant: 0,
        nombrePaiements: 0,
        paiementsParMode: {} as Record<ModePaiement, number>
      }
    );

    return stats;
  }

  async getTotalPaidForPaie(paieId: number): Promise<number> {
    const paiements = await prisma.paiementPaie.findMany({
      where: {
        paieId,
        statut: PaiementStatus.VALIDE
      }
    });

    return paiements.reduce((total, paiement) => total + paiement.montant, 0);
  }
}