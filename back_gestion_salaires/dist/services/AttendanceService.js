import { AttendanceRepository } from "../repositories/AttendanceRepository.js";
const attendanceRepo = new AttendanceRepository();
export class AttendanceService {
    async getAllByEntreprise(entrepriseId) {
        return attendanceRepo.findByEntrepriseId(entrepriseId);
    }
    async getAllByEntreprisePaginated(entrepriseId, page = 1, limit = 10) {
        const skip = (page - 1) * limit;
        const [data, total] = await Promise.all([
            attendanceRepo.findByEntrepriseIdPaginated(entrepriseId, skip, limit),
            attendanceRepo.countByEntrepriseId(entrepriseId)
        ]);
        const totalPages = Math.ceil(total / limit);
        return {
            data,
            pagination: {
                page,
                limit,
                total,
                totalPages
            }
        };
    }
    async getByEmploye(employeId) {
        return attendanceRepo.findByEmployeId(employeId);
    }
    async getByEmployeAndDate(employeId, date) {
        return attendanceRepo.findByEmployeIdAndDate(employeId, date);
    }
    async getByEntrepriseAndDateRange(entrepriseId, startDate, endDate) {
        return attendanceRepo.findByEntrepriseIdAndDateRange(entrepriseId, startDate, endDate);
    }
    async markAttendance(employeId, date, present, heuresTravaillees, entrepriseId) {
        const existing = await attendanceRepo.findByEmployeIdAndDate(employeId, date);
        if (existing) {
            const updated = await attendanceRepo.update(existing.id, {
                present,
                heuresTravaillees: present ? (heuresTravaillees ?? null) : null
            });
            if (!updated)
                throw new Error("Erreur lors de la mise à jour du pointage");
            return updated;
        }
        else {
            if (!entrepriseId) {
                const { PrismaClient } = await import('@prisma/client');
                const prisma = new PrismaClient();
                const employe = await prisma.employe.findUnique({ where: { id: employeId } });
                if (!employe)
                    throw new Error("Employé non trouvé");
                entrepriseId = employe.entrepriseId;
            }
            return attendanceRepo.create({
                employeId,
                entrepriseId,
                date,
                present,
                heuresTravaillees: present ? (heuresTravaillees ?? null) : null
            });
        }
    }
    async updateAttendance(id, data) {
        const updated = await attendanceRepo.update(id, data);
        if (!updated)
            throw new Error("Pointage non trouvé");
        return updated;
    }
    async deleteAttendance(id) {
        await attendanceRepo.delete(id);
    }
    async getAttendanceStats(employeId, startDate, endDate) {
        const [absences, heuresTotales] = await Promise.all([
            attendanceRepo.countAbsences(employeId, startDate, endDate),
            attendanceRepo.sumHeuresTravaillees(employeId, startDate, endDate)
        ]);
        const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        return {
            totalDays,
            absences,
            presences: totalDays - absences,
            heuresTotales,
            tauxPresence: ((totalDays - absences) / totalDays) * 100
        };
    }
    async getMonthlyAttendanceStats(entrepriseId, year) {
        const stats = [];
        for (let month = 1; month <= 12; month++) {
            const startDate = new Date(year, month - 1, 1);
            const endDate = new Date(year, month, 0);
            const attendances = await attendanceRepo.findByEntrepriseIdAndDateRange(entrepriseId, startDate, endDate);
            const totalPresences = attendances.filter(a => a.present).length;
            const totalAbsences = attendances.filter(a => !a.present).length;
            const totalHeures = attendances.reduce((sum, a) => sum + (a.heuresTravaillees || 0), 0);
            stats.push({
                month,
                presences: totalPresences,
                absences: totalAbsences,
                heuresTotales: totalHeures
            });
        }
        return stats;
    }
}
//# sourceMappingURL=AttendanceService.js.map