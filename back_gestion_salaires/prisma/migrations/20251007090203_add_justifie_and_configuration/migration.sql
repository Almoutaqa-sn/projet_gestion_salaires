-- AlterTable
ALTER TABLE `Attendance` ADD COLUMN `heuresSupp` DOUBLE NULL,
    ADD COLUMN `justifie` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `motif` VARCHAR(191) NULL;

-- CreateTable
CREATE TABLE `Configuration` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `entrepriseId` INTEGER NOT NULL,
    `heuresParJour` INTEGER NOT NULL DEFAULT 8,
    `joursParSemaine` INTEGER NOT NULL DEFAULT 6,
    `tauxHeuresSup` DOUBLE NOT NULL DEFAULT 1.25,

    UNIQUE INDEX `Configuration_entrepriseId_key`(`entrepriseId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Configuration` ADD CONSTRAINT `Configuration_entrepriseId_fkey` FOREIGN KEY (`entrepriseId`) REFERENCES `Entreprise`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
