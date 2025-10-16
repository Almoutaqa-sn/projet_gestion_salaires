import { Request, Response } from "express";
export declare class PaieController {
    static getAll(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    static getById(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    static getByCycleId(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    static getByEmployeId(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    static creerCyclePaie(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    static calculerPaies(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    static effectuerPaiement(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    static getStatsCycle(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    static getPaiesNonPayees(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
}
//# sourceMappingURL=PaieController.d.ts.map