import { PrismaClient, Paiement } from "@prisma/client";

const prisma = new PrismaClient();

export class PaiementRepository {
  async findAll(): Promise<Paiement[]> {
    return prisma.paiement.findMany({
      include: { employe: true, caissier: true },
    });
  }

  async findById(id: number): Promise<Paiement | null> {
    return prisma.paiement.findUnique({
      where: { id },
      include: { employe: true, caissier: true },
    });
  }

  async create(data: { montant: number; description?: string; employeId: number }): Promise<Paiement> {
    return prisma.paiement.create({ data });
  }

  async findByEntrepriseId(entrepriseId: number): Promise<Paiement[]> {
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

  async findByEntrepriseIds(entrepriseIds: number[]): Promise<Paiement[]> {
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

  async findByEntrepriseIdPaginated(entrepriseId: number, skip: number, take: number): Promise<Paiement[]> {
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

  async countByEntrepriseId(entrepriseId: number): Promise<number> {
    return prisma.paiement.count({
      where: {
        employe: {
          entrepriseId
        }
      }
    });
  }

  async findByEntrepriseIdsPaginated(entrepriseIds: number[], skip: number, take: number): Promise<Paiement[]> {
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

  async countByEntrepriseIds(entrepriseIds: number[]): Promise<number> {
    return prisma.paiement.count({
      where: {
        employe: {
          entrepriseId: { in: entrepriseIds }
        }
      }
    });
  }

  async findByEmployeId(employeId: number): Promise<Paiement[]> {
    return prisma.paiement.findMany({
      where: { employeId },
      include: { employe: true, caissier: true },
      orderBy: { createdAt: 'desc' }
    });
  }

  async findByEntrepriseIdAndDateRange(entrepriseId: number, startDate: Date, endDate: Date): Promise<Paiement[]> {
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
