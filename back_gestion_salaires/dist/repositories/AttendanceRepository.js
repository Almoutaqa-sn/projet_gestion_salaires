import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
export class AttendanceRepository {
    async findAll() {
        return prisma.attendance.findMany();
    }
    async findByEntrepriseId(entrepriseId) {
        return prisma.attendance.findMany({
            where: { entrepriseId },
            include: { employe: true }
        });
    }
    async findByEntrepriseIdPaginated(entrepriseId, skip, take) {
        return prisma.attendance.findMany({
            where: { entrepriseId },
            include: { employe: true },
            orderBy: { date: 'desc' },
            skip,
            take
        });
    }
    async countByEntrepriseId(entrepriseId) {
        return prisma.attendance.count({
            where: { entrepriseId }
        });
    }
    async findByEmployeId(employeId) {
        return prisma.attendance.findMany({
            where: { employeId },
            orderBy: { date: 'desc' }
        });
    }
    async findByEmployeIdAndDate(employeId, date) {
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
    async findByEntrepriseIdAndDateRange(entrepriseId, startDate, endDate) {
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
    async findByEmployeIdAndDateRange(employeId, startDate, endDate) {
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
    async findById(id) {
        return prisma.attendance.findUnique({ where: { id } });
    }
    async create(data) {
        return prisma.attendance.create({ data });
    }
    async update(id, data) {
        try {
            return await prisma.attendance.update({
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
            await prisma.attendance.delete({ where: { id } });
        }
        catch (e) {
            throw new Error("Pointage non trouvé");
        }
    }
    // Méthode pour compter les absences d'un employé sur une période
    async countAbsences(employeId, startDate, endDate) {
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
    async sumHeuresTravaillees(employeId, startDate, endDate) {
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
//# sourceMappingURL=AttendanceRepository.js.map