import { Attendance } from "@prisma/client";
interface PaginatedResult<T> {
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}
export declare class AttendanceService {
    getAllByEntreprise(entrepriseId: number): Promise<Attendance[]>;
    getAllByEntreprisePaginated(entrepriseId: number, page?: number, limit?: number): Promise<PaginatedResult<Attendance>>;
    getByEmploye(employeId: number): Promise<Attendance[]>;
    getByEmployeAndDate(employeId: number, date: Date): Promise<Attendance | null>;
    getByEntrepriseAndDateRange(entrepriseId: number, startDate: Date, endDate: Date): Promise<Attendance[]>;
    markAttendance(employeId: number, date: Date, present: boolean, heuresTravaillees?: number, entrepriseId?: number): Promise<Attendance>;
    updateAttendance(id: number, data: Partial<Attendance>): Promise<Attendance>;
    deleteAttendance(id: number): Promise<void>;
    getAttendanceStats(employeId: number, startDate: Date, endDate: Date): Promise<{
        totalDays: number;
        absences: number;
        presences: number;
        heuresTotales: number;
        tauxPresence: number;
    }>;
    getMonthlyAttendanceStats(entrepriseId: number, year: number): Promise<{
        month: number;
        presences: number;
        absences: number;
        heuresTotales: number;
    }[]>;
}
export {};
//# sourceMappingURL=AttendanceService.d.ts.map