/*
  Warnings:

  - Made the column `devise` on table `Entreprise` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE `Entreprise` ADD COLUMN `secteur` VARCHAR(191) NULL,
    ADD COLUMN `telephone` VARCHAR(191) NULL,
    MODIFY `devise` VARCHAR(191) NOT NULL DEFAULT 'XOF';
