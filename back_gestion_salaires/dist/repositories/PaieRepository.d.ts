import { Paie } from "@prisma/client";
export declare class PaieRepository {
    findAll(): Promise<Paie[]>;
    findById(id: number): Promise<Paie | null>;
    findByCycleId(cycleId: number): Promise<Paie[]>;
    findByEmployeId(employeId: number): Promise<Paie[]>;
    create(data: {
        employeId: number;
        cycleId: number;
        salaireBrut: number;
        retenues: number;
        salaireNet: number;
        nombreAbsences?: number;
        commentaires?: string;
    }): Promise<Paie>;
    update(id: number, data: Partial<Paie>): Promise<Paie>;
    delete(id: number): Promise<Paie>;
    findUnpaidPaies(cycleId: number): Promise<Paie[]>;
    findPaidPaies(cycleId: number): Promise<Paie[]>;
    getCycleStats(cycleId: number): Promise<{
        totalBrut: number;
        totalRetenues: number;
        totalNet: number;
        nombrePaies: number;
        nombrePayees: number;
    }>;
}
//# sourceMappingURL=PaieRepository.d.ts.map