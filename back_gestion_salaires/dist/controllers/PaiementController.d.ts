import { Request, Response } from "express";
export declare class PaiementController {
    static getAll(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    static getById(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    static create(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    static getByEmployeId(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    static createWithCalculatedSalary(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    static getMonthlyStats(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
}
//# sourceMappingURL=PaiementController.d.ts.map