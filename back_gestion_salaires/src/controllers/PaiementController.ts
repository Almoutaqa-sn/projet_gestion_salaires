import { Request, Response } from "express";
import { PaiementService } from "../services/PaiementService.js";

const paiementService = new PaiementService();

export class PaiementController {
  static async getAll(req: Request, res: Response) {
    try {
      const user = (req as any).user;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 2; // Default to 2 payments per page
      let entrepriseId: number;

      // Validate pagination parameters
      if (page < 1 || limit < 1 || limit > 100) {
        return res.status(400).json({ message: "Paramètres de pagination invalides" });
      }

      if (user.role === 'SUPER_ADMIN') {
        // Super admin can see all payments or filter by entreprise
        const entrepriseIdParam = req.query.entrepriseId ? parseInt(req.query.entrepriseId as string) : undefined;
        if (entrepriseIdParam) {
          // Check if entreprise is created by super admin
          const { PrismaClient } = await import('@prisma/client');
          const prisma = new PrismaClient();
          const entreprise = await prisma.entreprise.findUnique({
            where: { id: entrepriseIdParam },
            select: { createdById: true }
          });
          if (!entreprise || entreprise.createdById !== user.id) {
            return res.status(403).json({ message: "Accès non autorisé" });
          }
          entrepriseId = entrepriseIdParam;
        } else {
          // Return paginated payments for entreprises created by super admin
          const { PrismaClient } = await import('@prisma/client');
          const prisma = new PrismaClient();
          const entreprises = await prisma.entreprise.findMany({
            where: { createdById: user.id },
            select: { id: true }
          });
          const entrepriseIds = entreprises.map(e => e.id);
          const skip = (page - 1) * limit;
          const result = await paiementService.getAllPaginatedByCreator(user.id, page, limit);
          return res.json(result);
        }
      } else if (user.role === 'ADMIN' || user.role === 'CAISSIER') {
        entrepriseId = user.entrepriseId;
        if (!entrepriseId) {
          return res.status(400).json({ message: "Entreprise non trouvée pour cet utilisateur" });
        }
      } else {
        return res.status(403).json({ message: "Accès refusé" });
      }

      // Return paginated payments for the entreprise
      const result = await paiementService.getAllPaginated(entrepriseId, page, limit);
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  }

  static async getById(req: Request, res: Response) {
    try {
      const idParam = req.params.id;
      if (!idParam || isNaN(parseInt(idParam))) {
        return res.status(400).json({ message: "ID invalide" });
      }
      const id = parseInt(idParam);
      const user = (req as any).user;

      const paiement = await paiementService.getById(id);
      if (!paiement) return res.status(404).json({ message: "Paiement non trouvé" });

      // Check authorization based on user's entreprise
      if (user.role === 'SUPER_ADMIN') {
        // Check if the paiement belongs to an entreprise created by the super admin
        const { PrismaClient } = await import('@prisma/client');
        const prisma = new PrismaClient();
        const employe = await prisma.employe.findUnique({
          where: { id: paiement.employeId },
          select: { entrepriseId: true }
        });
        if (!employe) return res.status(404).json({ message: "Employé non trouvé" });

        const entreprise = await prisma.entreprise.findUnique({
          where: { id: employe.entrepriseId },
          select: { createdById: true }
        });
        if (!entreprise || entreprise.createdById !== user.id) {
          return res.status(403).json({ message: "Accès non autorisé" });
        }
      } else if (user.role === 'ADMIN' || user.role === 'CAISSIER') {
        // Check if the paiement belongs to the user's entreprise
        const { PrismaClient } = await import('@prisma/client');
        const prisma = new PrismaClient();
        const employe = await prisma.employe.findUnique({
          where: { id: paiement.employeId },
          select: { entrepriseId: true }
        });
        if (!employe || employe.entrepriseId !== user.entrepriseId) {
          return res.status(403).json({ message: "Accès non autorisé" });
        }
      } else {
        return res.status(403).json({ message: "Accès refusé" });
      }

      res.json(paiement);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  }

  static async create(req: Request, res: Response) {
    try {
      const { montant, description, employeId } = req.body;
      const user = (req as any).user;

      if (!montant || !employeId) {
        return res.status(400).json({ message: "Montant et employé requis" });
      }

      // Verify that the employe belongs to the user's entreprise
      const { PrismaClient } = await import('@prisma/client');
      const prisma = new PrismaClient();
      const employe = await prisma.employe.findUnique({
        where: { id: parseInt(employeId) },
        select: { entrepriseId: true }
      });

      if (!employe) {
        return res.status(404).json({ message: "Employé non trouvé" });
      }

      if (user.role === 'SUPER_ADMIN') {
        // Check if entreprise is created by super admin
        const entreprise = await prisma.entreprise.findUnique({
          where: { id: employe.entrepriseId },
          select: { createdById: true }
        });
        if (!entreprise || entreprise.createdById !== user.id) {
          return res.status(403).json({ message: "Accès non autorisé" });
        }
      } else if (user.role === 'CAISSIER') {
        // Caissier can only create payments for their entreprise
        if (employe.entrepriseId !== user.entrepriseId) {
          return res.status(403).json({ message: "Accès non autorisé" });
        }
      } else {
        return res.status(403).json({ message: "Accès refusé" });
      }

      const paiement = await paiementService.create({
        montant,
        description,
        employeId,
        caissierId: user.id
      } as any);
      res.status(201).json(paiement);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  }

  static async getByEmployeId(req: Request, res: Response) {
    try {
      const employeIdParam = req.params.employeId;
      if (!employeIdParam || isNaN(parseInt(employeIdParam))) {
        return res.status(400).json({ message: "ID employé invalide" });
      }
      const employeId = parseInt(employeIdParam);
      const user = (req as any).user;

      // Verify that the employe belongs to the user's entreprise
      const { PrismaClient } = await import('@prisma/client');
      const prisma = new PrismaClient();
      const employe = await prisma.employe.findUnique({
        where: { id: employeId },
        select: { entrepriseId: true }
      });

      if (!employe) {
        return res.status(404).json({ message: "Employé non trouvé" });
      }

      if (user.role === 'SUPER_ADMIN') {
        // Check if entreprise is created by super admin
        const entreprise = await prisma.entreprise.findUnique({
          where: { id: employe.entrepriseId },
          select: { createdById: true }
        });
        if (!entreprise || entreprise.createdById !== user.id) {
          return res.status(403).json({ message: "Accès non autorisé" });
        }
      } else if (user.role === 'ADMIN' || user.role === 'CAISSIER') {
        if (employe.entrepriseId !== user.entrepriseId) {
          return res.status(403).json({ message: "Accès non autorisé" });
        }
      } else {
        return res.status(403).json({ message: "Accès refusé" });
      }

      const paiements = await paiementService.getByEmployeId(employeId);
      res.json(paiements);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  }

  static async createWithCalculatedSalary(req: Request, res: Response) {
    try {
      const { employeId, startDate, endDate, description } = req.body;
      const user = (req as any).user;

      if (!employeId || !startDate || !endDate) {
        return res.status(400).json({ message: "Employé, date de début et date de fin requis" });
      }

      // Verify that the employe belongs to the user's entreprise
      const { PrismaClient } = await import('@prisma/client');
      const prisma = new PrismaClient();
      const employe = await prisma.employe.findUnique({
        where: { id: parseInt(employeId) },
        select: { entrepriseId: true }
      });

      if (!employe) {
        return res.status(404).json({ message: "Employé non trouvé" });
      }

      if (user.role === 'SUPER_ADMIN') {
        // Check if entreprise is created by super admin
        const entreprise = await prisma.entreprise.findUnique({
          where: { id: employe.entrepriseId },
          select: { createdById: true }
        });
        if (!entreprise || entreprise.createdById !== user.id) {
          return res.status(403).json({ message: "Accès non autorisé" });
        }
      } else if (user.role === 'CAISSIER') {
        // Caissier can only create payments for their entreprise
        if (employe.entrepriseId !== user.entrepriseId) {
          return res.status(403).json({ message: "Accès non autorisé" });
        }
      } else {
        return res.status(403).json({ message: "Accès refusé" });
      }

      const paiement = await paiementService.createWithCalculatedSalary(
        parseInt(employeId),
        new Date(startDate),
        new Date(endDate),
        description
      );
      res.status(201).json(paiement);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  }

  static async getMonthlyStats(req: Request, res: Response) {
    try {
      const user = (req as any).user;
      const entrepriseId = req.query.entrepriseId ? parseInt(req.query.entrepriseId as string) : undefined;
      const year = req.query.year ? parseInt(req.query.year as string) : new Date().getFullYear();

      let allowedEntrepriseId: number;
      if (user.role === 'SUPER_ADMIN') {
        if (!entrepriseId) {
          return res.status(400).json({ message: "EntrepriseId requis pour le super admin" });
        }
        const { PrismaClient } = await import('@prisma/client');
        const prisma = new PrismaClient();
        const entreprise = await prisma.entreprise.findUnique({
          where: { id: entrepriseId },
          select: { createdById: true }
        });
        if (!entreprise || entreprise.createdById !== user.id) {
          return res.status(403).json({ message: "Accès non autorisé" });
        }
        allowedEntrepriseId = entrepriseId;
      } else if (user.role === 'ADMIN') {
        if (entrepriseId) {
          if (user.entrepriseId && user.entrepriseId !== entrepriseId) {
            return res.status(403).json({ message: "Accès non autorisé" });
          }
          allowedEntrepriseId = entrepriseId;
        } else {
          allowedEntrepriseId = user.entrepriseId;
        }
        if (!allowedEntrepriseId) {
          return res.status(400).json({ message: "Entreprise non trouvée pour cet utilisateur" });
        }
      } else {
        return res.status(403).json({ message: "Accès refusé" });
      }

      const stats = await paiementService.getMonthlyPaiementStats(allowedEntrepriseId, year);
      res.json(stats);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  }
}
