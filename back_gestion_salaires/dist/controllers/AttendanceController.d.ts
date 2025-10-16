import { Request, Response } from "express";
export declare class AttendanceController {
    getByEntreprise(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    getByEntreprisePaginated(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    getByEmploye(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    markAttendance(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    updateAttendance(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    getAttendanceStats(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    getMonthlyStats(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
}
//# sourceMappingURL=AttendanceController.d.ts.map