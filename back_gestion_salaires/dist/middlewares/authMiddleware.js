import jwt from "jsonwebtoken";
export function authenticate(req, res, next) {
    console.log("Middleware authenticate appelé pour:", req.path);
    const token = req.headers["authorization"]?.split(" ")[1];
    if (!token) {
        console.log("Token manquant");
        return res.status(401).json({ message: "Token manquant" });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    }
    catch (err) {
        return res.status(403).json({ message: "Token invalide" });
    }
}
export function authorize(roles) {
    return (req, res, next) => {
        const user = req.user;
        if (!roles.includes(user.role)) {
            return res.status(403).json({ message: "Accès refusé" });
        }
        next();
    };
}
export function authorizeEntreprise() {
    return async (req, res, next) => {
        const user = req.user;
        const entrepriseId = Number(req.params.id);
        if (user.role === 'SUPER_ADMIN') {
            // Check if the entreprise was created by this super admin
            const { PrismaClient } = await import('@prisma/client');
            const prisma = new PrismaClient();
            const entreprise = await prisma.entreprise.findUnique({
                where: { id: entrepriseId },
                select: { createdById: true }
            });
            if (!entreprise || entreprise.createdById !== user.id) {
                return res.status(403).json({ message: "Accès refusé" });
            }
        }
        else if (user.role === 'ADMIN' || user.role === 'CAISSIER') {
            if (user.entrepriseId !== entrepriseId) {
                return res.status(403).json({ message: "Accès refusé" });
            }
        }
        else {
            return res.status(403).json({ message: "Accès refusé" });
        }
        next();
    };
}
//# sourceMappingURL=authMiddleware.js.map