-- AlterTable
ALTER TABLE `Paiement` ADD COLUMN `payrollCycleId` INTEGER NULL;

-- CreateTable
CREATE TABLE `PayrollCycle` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `entrepriseId` INTEGER NOT NULL,
    `nom` VARCHAR(191) NOT NULL,
    `dateDebut` DATETIME(3) NOT NULL,
    `dateFin` DATETIME(3) NOT NULL,
    `statut` ENUM('BROUILLON', 'CALCULE', 'APPROUVE', 'TRAITE', 'ANNULE') NOT NULL DEFAULT 'BROUILLON',
    `totalMontant` DOUBLE NULL,
    `nombreEmployes` INTEGER NOT NULL DEFAULT 0,
    `commentaires` VARCHAR(191) NULL,
    `createdBy` INTEGER NOT NULL,
    `approvedBy` INTEGER NULL,
    `approvedAt` DATETIME(3) NULL,
    `processedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Paiement` ADD CONSTRAINT `Paiement_payrollCycleId_fkey` FOREIGN KEY (`payrollCycleId`) REFERENCES `PayrollCycle`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PayrollCycle` ADD CONSTRAINT `PayrollCycle_entrepriseId_fkey` FOREIGN KEY (`entrepriseId`) REFERENCES `Entreprise`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
