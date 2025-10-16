import { PrismaClient, Attendance } from "@prisma/client";
import { IRepository } from "./IRepository.js";

const prisma = new PrismaClient();

export class AttendanceRepository implements IRepository<Attendance> {
  async findAll(): Promise<Attendance[]> {
    return prisma.attendance.findMany();
  }

  async findByEntrepriseId(entrepriseId: number): Promise<Attendance[]> {
    return prisma.attendance.findMany({
      where: { entrepriseId },
      include: { employe: true }
    });
  }

  async findByEntrepriseIdPaginated(entrepriseId: number, skip: number, take: number): Promise<Attendance[]> {
    return prisma.attendance.findMany({
      where: { entrepriseId },
      include: { employe: true },
      orderBy: { date: 'desc' },
      skip,
      take
    });
  }

  async countByEntrepriseId(entrepriseId: number): Promise<number> {
    return prisma.attendance.count({
      where: { entrepriseId }
    });
  }

  async findByEmployeId(employeId: number): Promise<Attendance[]> {
    return prisma.attendance.findMany({
      where: { employeId },
      orderBy: { date: 'desc' }
    });
  }

  async findByEmployeIdAndDate(employeId: number, date: Date): Promise<Attendance | null> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return prisma.attendance.findFirst({
      where: {
        employeId,
        date: {
          gte: startOfDay,
          lte: endOfDay
        }
      }
    });
  }

  async findByEntrepriseIdAndDateRange(entrepriseId: number, startDate: Date, endDate: Date): Promise<Attendance[]> {
    return prisma.attendance.findMany({
      where: {
        entrepriseId,
        date: {
          gte: startDate,
          lte: endDate
        }
      },
      include: { employe: true },
      orderBy: { date: 'asc' }
    });
  }
  async findByEmployeIdAndDateRange(employeId: number, startDate: Date, endDate: Date): Promise<Attendance[]> {
    return prisma.attendance.findMany({
      where: {
        employeId,
        date: {
          gte: startDate,
          lte: endDate
        }
      },
      orderBy: { date: 'asc' }
    });
  }


  async findById(id: number): Promise<Attendance | null> {
    return prisma.attendance.findUnique({ where: { id } });
  }

  async create(data: Omit<Attendance, "id">): Promise<Attendance> {
    return prisma.attendance.create({ data });
  }

  async update(id: number, data: Partial<Attendance>): Promise<Attendance | null> {
    try {
      return await prisma.attendance.update({
        where: { id },
        data,
      });
    } catch (e) {
      return null; // Not found
    }
  }

  async delete(id: number): Promise<void> {
    try {
      await prisma.attendance.delete({ where: { id } });
    } catch (e) {
      throw new Error("Pointage non trouvé");
    }
  }

  // Méthode pour compter les absences d'un employé sur une période
  async countAbsences(employeId: number, startDate: Date, endDate: Date): Promise<number> {
    return prisma.attendance.count({
      where: {
        employeId,
        date: {
          gte: startDate,
          lte: endDate
        },
        present: false
      }
    });
  }

  // Méthode pour calculer les heures totales travaillées sur une période
  async sumHeuresTravaillees(employeId: number, startDate: Date, endDate: Date): Promise<number> {
    const result = await prisma.attendance.aggregate({
      where: {
        employeId,
        date: {
          gte: startDate,
          lte: endDate
        },
        present: true
      },
      _sum: {
        heuresTravaillees: true
      }
    });
    return result._sum.heuresTravaillees || 0;
  }
}