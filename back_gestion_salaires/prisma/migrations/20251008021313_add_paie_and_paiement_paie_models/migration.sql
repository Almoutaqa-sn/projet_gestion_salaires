/*
  Warnings:

  - You are about to drop the column `payrollCycleId` on the `Paiement` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE `Paiement` DROP FOREIGN KEY `Paiement_payrollCycleId_fkey`;

-- DropIndex
DROP INDEX `Paiement_payrollCycleId_fkey` ON `Paiement`;

-- AlterTable
ALTER TABLE `Paiement` DROP COLUMN `payrollCycleId`;

-- CreateTable
CREATE TABLE `Paie` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `employeId` INTEGER NOT NULL,
    `cycleId` INTEGER NOT NULL,
    `salaireBrut` DOUBLE NOT NULL,
    `retenues` DOUBLE NOT NULL DEFAULT 0,
    `salaireNet` DOUBLE NOT NULL,
    `statut` ENUM('EN_ATTENTE', 'PAYEE', 'ANNULEE') NOT NULL DEFAULT 'EN_ATTENTE',
    `nombreAbsences` INTEGER NOT NULL DEFAULT 0,
    `commentaires` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PaiementPaie` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `paieId` INTEGER NOT NULL,
    `datePaiement` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `caissierId` INTEGER NOT NULL,
    `modePaiement` ENUM('ESPECES', 'VIREMENT', 'CHEQUE', 'CARTE_BANCAIRE') NOT NULL,
    `montant` DOUBLE NOT NULL,
    `statut` ENUM('EN_COURS', 'VALIDE', 'ANNULE', 'REJETE') NOT NULL DEFAULT 'EN_COURS',
    `commentaires` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Paie` ADD CONSTRAINT `Paie_employeId_fkey` FOREIGN KEY (`employeId`) REFERENCES `Employe`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Paie` ADD CONSTRAINT `Paie_cycleId_fkey` FOREIGN KEY (`cycleId`) REFERENCES `PayrollCycle`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PaiementPaie` ADD CONSTRAINT `PaiementPaie_paieId_fkey` FOREIGN KEY (`paieId`) REFERENCES `Paie`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PaiementPaie` ADD CONSTRAINT `PaiementPaie_caissierId_fkey` FOREIGN KEY (`caissierId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
