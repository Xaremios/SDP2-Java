/*
  Warnings:

  - The primary key for the `log` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `user_id` on the `log` table. The data in that column could be lost. The data in that column will be cast from `BigInt` to `Int`.
  - You are about to alter the column `id` on the `log` table. The data in that column could be lost. The data in that column will be cast from `BigInt` to `Int`.
  - The primary key for the `machine` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `id` on the `machine` table. The data in that column could be lost. The data in that column will be cast from `BigInt` to `Int`.
  - The primary key for the `maintenance` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `id` on the `maintenance` table. The data in that column could be lost. The data in that column will be cast from `BigInt` to `Int`.
  - The primary key for the `notification` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `site_id` on the `notification` table. The data in that column could be lost. The data in that column will be cast from `BigInt` to `Int`.
  - You are about to alter the column `id` on the `notification` table. The data in that column could be lost. The data in that column will be cast from `BigInt` to `Int`.
  - You are about to alter the column `NotificationEntity_id` on the `notificationentity_labels` table. The data in that column could be lost. The data in that column will be cast from `BigInt` to `Int`.
  - The primary key for the `site` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `id` on the `site` table. The data in that column could be lost. The data in that column will be cast from `BigInt` to `Int`.
  - The primary key for the `user` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `id` on the `user` table. The data in that column could be lost. The data in that column will be cast from `BigInt` to `Int`.
  - You are about to alter the column `site_id` on the `user` table. The data in that column could be lost. The data in that column will be cast from `BigInt` to `Int`.
  - Made the column `site_id` on table `machine` required. This step will fail if there are existing NULL values in that column.
  - Made the column `active` on table `machine` required. This step will fail if there are existing NULL values in that column.
  - Made the column `code` on table `machine` required. This step will fail if there are existing NULL values in that column.
  - Made the column `name` on table `machine` required. This step will fail if there are existing NULL values in that column.
  - Made the column `productinfo` on table `machine` required. This step will fail if there are existing NULL values in that column.
  - Made the column `productionstatus` on table `machine` required. This step will fail if there are existing NULL values in that column.
  - Made the column `status` on table `machine` required. This step will fail if there are existing NULL values in that column.
  - Made the column `technician_id` on table `machine` required. This step will fail if there are existing NULL values in that column.
  - Made the column `machine_id` on table `maintenance` required. This step will fail if there are existing NULL values in that column.
  - Made the column `reporter_id` on table `maintenance` required. This step will fail if there are existing NULL values in that column.
  - Made the column `maintenancedate` on table `maintenance` required. This step will fail if there are existing NULL values in that column.
  - Made the column `reason` on table `maintenance` required. This step will fail if there are existing NULL values in that column.
  - Made the column `starttime` on table `maintenance` required. This step will fail if there are existing NULL values in that column.
  - Made the column `status` on table `maintenance` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `read` to the `Notification` table without a default value. This is not possible if the table is not empty.
  - Made the column `active` on table `site` required. This step will fail if there are existing NULL values in that column.
  - Made the column `city` on table `site` required. This step will fail if there are existing NULL values in that column.
  - Made the column `country` on table `site` required. This step will fail if there are existing NULL values in that column.
  - Made the column `name` on table `site` required. This step will fail if there are existing NULL values in that column.
  - Made the column `responsible_id` on table `site` required. This step will fail if there are existing NULL values in that column.
  - Made the column `street` on table `site` required. This step will fail if there are existing NULL values in that column.
  - Made the column `streetnumber` on table `site` required. This step will fail if there are existing NULL values in that column.
  - Made the column `zipcode` on table `site` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE `log` DROP FOREIGN KEY `FK_Log_user_id`;

-- DropForeignKey
ALTER TABLE `machine` DROP FOREIGN KEY `FK_Machine_TECHNICIAN_ID`;

-- DropForeignKey
ALTER TABLE `machine` DROP FOREIGN KEY `FK_Machine_site_id`;

-- DropForeignKey
ALTER TABLE `maintenance` DROP FOREIGN KEY `FK_Maintenance_machine_id`;

-- DropForeignKey
ALTER TABLE `maintenance` DROP FOREIGN KEY `FK_Maintenance_reporter_id`;

-- DropForeignKey
ALTER TABLE `notification` DROP FOREIGN KEY `FK_Notification_site_id`;

-- DropForeignKey
ALTER TABLE `notificationentity_labels` DROP FOREIGN KEY `FK_NotificationEntity_LABELS_NotificationEntity_id`;

-- DropForeignKey
ALTER TABLE `site` DROP FOREIGN KEY `FK_Site_RESPONSIBLE_ID`;

-- DropForeignKey
ALTER TABLE `user` DROP FOREIGN KEY `FK_User_SITE_ID`;

-- AlterTable
ALTER TABLE `log` DROP PRIMARY KEY,
    MODIFY `user_id` INTEGER NOT NULL,
    MODIFY `id` INTEGER NOT NULL AUTO_INCREMENT,
    ADD PRIMARY KEY (`id`);

-- AlterTable
ALTER TABLE `machine` DROP PRIMARY KEY,
    MODIFY `site_id` INTEGER NOT NULL,
    MODIFY `active` BOOLEAN NOT NULL DEFAULT false,
    MODIFY `code` VARCHAR(255) NOT NULL,
    MODIFY `id` INTEGER NOT NULL AUTO_INCREMENT,
    MODIFY `name` VARCHAR(255) NOT NULL,
    MODIFY `productinfo` VARCHAR(255) NOT NULL,
    MODIFY `productionstatus` VARCHAR(255) NOT NULL,
    MODIFY `status` VARCHAR(255) NOT NULL,
    MODIFY `technician_id` INTEGER NOT NULL,
    ADD PRIMARY KEY (`id`);

-- AlterTable
ALTER TABLE `maintenance` DROP PRIMARY KEY,
    MODIFY `machine_id` INTEGER NOT NULL,
    MODIFY `reporter_id` INTEGER NOT NULL,
    MODIFY `id` INTEGER NOT NULL AUTO_INCREMENT,
    MODIFY `maintenancedate` DATE NOT NULL,
    MODIFY `reason` VARCHAR(255) NOT NULL,
    MODIFY `starttime` TIME(6) NOT NULL,
    MODIFY `status` VARCHAR(255) NOT NULL,
    ADD PRIMARY KEY (`id`);

-- AlterTable
ALTER TABLE `notification` DROP PRIMARY KEY,
    ADD COLUMN `read` BOOLEAN NOT NULL,
    MODIFY `site_id` INTEGER NOT NULL,
    MODIFY `id` INTEGER NOT NULL AUTO_INCREMENT,
    ADD PRIMARY KEY (`id`);

-- AlterTable
ALTER TABLE `notificationentity_labels` MODIFY `NotificationEntity_id` INTEGER NULL;

-- AlterTable
ALTER TABLE `site` DROP PRIMARY KEY,
    MODIFY `active` BOOLEAN NOT NULL DEFAULT true,
    MODIFY `city` VARCHAR(255) NOT NULL,
    MODIFY `country` VARCHAR(255) NOT NULL,
    MODIFY `id` INTEGER NOT NULL AUTO_INCREMENT,
    MODIFY `name` VARCHAR(255) NOT NULL,
    MODIFY `responsible_id` INTEGER NOT NULL,
    MODIFY `street` VARCHAR(255) NOT NULL,
    MODIFY `streetnumber` INTEGER NOT NULL,
    MODIFY `zipcode` INTEGER NOT NULL,
    ADD PRIMARY KEY (`id`);

-- AlterTable
ALTER TABLE `user` DROP PRIMARY KEY,
    MODIFY `id` INTEGER NOT NULL AUTO_INCREMENT,
    MODIFY `site_id` INTEGER NULL,
    ADD PRIMARY KEY (`id`);

-- AddForeignKey
ALTER TABLE `Log` ADD CONSTRAINT `FK_Log_user_id` FOREIGN KEY (`user_id`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Machine` ADD CONSTRAINT `FK_Machine_TECHNICIAN_ID` FOREIGN KEY (`technician_id`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Machine` ADD CONSTRAINT `FK_Machine_site_id` FOREIGN KEY (`site_id`) REFERENCES `Site`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Maintenance` ADD CONSTRAINT `FK_Maintenance_machine_id` FOREIGN KEY (`machine_id`) REFERENCES `Machine`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Maintenance` ADD CONSTRAINT `FK_Maintenance_reporter_id` FOREIGN KEY (`reporter_id`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Notification` ADD CONSTRAINT `FK_Notification_site_id` FOREIGN KEY (`site_id`) REFERENCES `Site`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `NotificationEntity_LABELS` ADD CONSTRAINT `FK_NotificationEntity_LABELS_NotificationEntity_id` FOREIGN KEY (`NotificationEntity_id`) REFERENCES `Notification`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Site` ADD CONSTRAINT `FK_Site_RESPONSIBLE_ID` FOREIGN KEY (`responsible_id`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `User` ADD CONSTRAINT `FK_User_SITE_ID` FOREIGN KEY (`site_id`) REFERENCES `Site`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
