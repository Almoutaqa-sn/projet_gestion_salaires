import { PrismaClient, Role, TypeContrat } from "@prisma/client";
import bcrypt from "bcrypt";
const prisma = new PrismaClient();
async function main() {
    // 🔹 Nettoyer les données existantes (dans l'ordre des dépendances)
    await prisma.paiement.deleteMany();
    await prisma.employe.deleteMany();
    await prisma.user.deleteMany();
    await prisma.entreprise.deleteMany();
    // 🔹 Créer un Super Admin global
    const superAdminPassword = await bcrypt.hash("super123", 10);
    const superAdmin = await prisma.user.create({
        data: {
            nom: "Super Admin",
            email: "super@admin.com",
            password: superAdminPassword,
            role: Role.SUPER_ADMIN,
            entrepriseId: null, // pas lié à une entreprise
        },
    });
    // 🔹 Créer une entreprise
    const entreprise = await prisma.entreprise.create({
        data: {
            nom: "Entreprise Test",
            adresse: "Dakar, Sénégal",
            telephone: "+221770000000",
            secteur: "Informatique",
            devise: "XOF",
            createdById: superAdmin.id,
        },
    });
    // 🔹 Créer un admin pour cette entreprise
    const adminPassword = await bcrypt.hash("admin123", 10);
    const adminUser = await prisma.user.create({
        data: {
            nom: "Admin Entreprise",
            email: "admin@entreprise.com",
            password: adminPassword,
            role: Role.ADMIN,
            entrepriseId: entreprise.id,
        },
    });
    // 🔹 Créer un caissier pour cette entreprise
    const caissierPassword = await bcrypt.hash("caissier123", 10);
    const caissierUser = await prisma.user.create({
        data: {
            nom: "Caissier Test",
            email: "caissier@entreprise.com",
            password: caissierPassword,
            role: Role.CAISSIER,
            entrepriseId: entreprise.id,
        },
    });
    // 🔹 Créer quelques employés « simples »
    const employes = await prisma.employe.createMany({
        data: [
            {
                prenom: "Mamadou",
                nom: "Sarr",
                telephone: "+221770011122",
                typeContrat: TypeContrat.MENSUEL,
                salaire: 200000,
                entrepriseId: entreprise.id,
            },
            {
                prenom: "Aissatou",
                nom: "Diallo",
                telephone: "+221770022233",
                typeContrat: TypeContrat.HEBDOMADAIRE,
                salaire: 50000,
                entrepriseId: entreprise.id,
            },
            {
                prenom: "Ousmane",
                nom: "Ba",
                telephone: "+221770033344",
                typeContrat: TypeContrat.JOURNALIER,
                salaire: 5000,
                entrepriseId: entreprise.id,
            },
        ],
    });
    // 🔹 Optionnel : créer quelques paiements de test
    const tousEmployes = await prisma.employe.findMany({ where: { entrepriseId: entreprise.id } });
    for (const emp of tousEmployes) {
        await prisma.paiement.create({
            data: {
                montant: emp.salaire,
                description: "Paiement de test",
                employeId: emp.id,
            },
        });
    }
    console.log("✅ Seed terminé avec succès !");
}
main()
    .catch((e) => {
    console.error("❌ Erreur lors du seed:", e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map