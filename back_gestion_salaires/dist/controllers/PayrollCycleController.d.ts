import { Request, Response } from "express";
export declare class PayrollCycleController {
    static getAll(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    static getById(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    static create(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    static update(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    static delete(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    static calculateCycle(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    static approveCycle(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    static processCycle(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    static cancelCycle(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    static getCycleStats(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    static getActiveCycles(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
}
//# sourceMappingURL=PayrollCycleController.d.ts.map