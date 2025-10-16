import { Attendance } from "@prisma/client";
import { IRepository } from "./IRepository.js";
export declare class AttendanceRepository implements IRepository<Attendance> {
    findAll(): Promise<Attendance[]>;
    findByEntrepriseId(entrepriseId: number): Promise<Attendance[]>;
    findByEntrepriseIdPaginated(entrepriseId: number, skip: number, take: number): Promise<Attendance[]>;
    countByEntrepriseId(entrepriseId: number): Promise<number>;
    findByEmployeId(employeId: number): Promise<Attendance[]>;
    findByEmployeIdAndDate(employeId: number, date: Date): Promise<Attendance | null>;
    findByEntrepriseIdAndDateRange(entrepriseId: number, startDate: Date, endDate: Date): Promise<Attendance[]>;
    findByEmployeIdAndDateRange(employeId: number, startDate: Date, endDate: Date): Promise<Attendance[]>;
    findById(id: number): Promise<Attendance | null>;
    create(data: Omit<Attendance, "id">): Promise<Attendance>;
    update(id: number, data: Partial<Attendance>): Promise<Attendance | null>;
    delete(id: number): Promise<void>;
    countAbsences(employeId: number, startDate: Date, endDate: Date): Promise<number>;
    sumHeuresTravaillees(employeId: number, startDate: Date, endDate: Date): Promise<number>;
}
//# sourceMappingURL=AttendanceRepository.d.ts.map