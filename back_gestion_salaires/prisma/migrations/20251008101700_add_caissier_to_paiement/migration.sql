-- AlterTable
ALTER TABLE `Paiement` ADD COLUMN `caissierId` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `Paiement` ADD CONSTRAINT `Paiement_caissierId_fkey` FOREIGN KEY (`caissierId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
