/*
  Warnings:

  - The primary key for the `log` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `ACTION` on the `log` table. All the data in the column will be lost.
  - You are about to drop the column `ID` on the `log` table. All the data in the column will be lost.
  - You are about to drop the column `TIMESTAMP` on the `log` table. All the data in the column will be lost.
  - You are about to alter the column `user_id` on the `log` table. The data in that column could be lost. The data in that column will be cast from `BigInt` to `Int`.
  - The primary key for the `machine` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `ACTIVE` on the `machine` table. All the data in the column will be lost.
  - You are about to drop the column `CODE` on the `machine` table. All the data in the column will be lost.
  - You are about to drop the column `ID` on the `machine` table. All the data in the column will be lost.
  - You are about to drop the column `LAST_DOWNTIME` on the `machine` table. All the data in the column will be lost.
  - You are about to drop the column `NAME` on the `machine` table. All the data in the column will be lost.
  - You are about to drop the column `PRODUCTINFO` on the `machine` table. All the data in the column will be lost.
  - You are about to drop the column `PRODUCTIONSTATUS` on the `machine` table. All the data in the column will be lost.
  - You are about to drop the column `STATUS` on the `machine` table. All the data in the column will be lost.
  - You are about to drop the column `TECHNICIAN_ID` on the `machine` table. All the data in the column will be lost.
  - The primary key for the `maintenance` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `ENDTIME` on the `maintenance` table. All the data in the column will be lost.
  - You are about to drop the column `ID` on the `maintenance` table. All the data in the column will be lost.
  - You are about to drop the column `MAINTENANCEDATE` on the `maintenance` table. All the data in the column will be lost.
  - You are about to drop the column `REASON` on the `maintenance` table. All the data in the column will be lost.
  - You are about to drop the column `REMARKS` on the `maintenance` table. All the data in the column will be lost.
  - You are about to drop the column `STARTTIME` on the `maintenance` table. All the data in the column will be lost.
  - You are about to drop the column `STATUS` on the `maintenance` table. All the data in the column will be lost.
  - The primary key for the `notification` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `DESCRIPTION` on the `notification` table. All the data in the column will be lost.
  - You are about to drop the column `ID` on the `notification` table. All the data in the column will be lost.
  - You are about to drop the column `TIMESTAMP` on the `notification` table. All the data in the column will be lost.
  - You are about to drop the column `TITLE` on the `notification` table. All the data in the column will be lost.
  - You are about to alter the column `site_id` on the `notification` table. The data in that column could be lost. The data in that column will be cast from `BigInt` to `Int`.
  - You are about to drop the column `LABELS` on the `notificationentity_labels` table. All the data in the column will be lost.
  - You are about to drop the column `NotificationEntity_ID` on the `notificationentity_labels` table. All the data in the column will be lost.
  - The primary key for the `site` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `ACTIVE` on the `site` table. All the data in the column will be lost.
  - You are about to drop the column `BOX` on the `site` table. All the data in the column will be lost.
  - You are about to drop the column `CITY` on the `site` table. All the data in the column will be lost.
  - You are about to drop the column `COUNTRY` on the `site` table. All the data in the column will be lost.
  - You are about to drop the column `ID` on the `site` table. All the data in the column will be lost.
  - You are about to drop the column `NAME` on the `site` table. All the data in the column will be lost.
  - You are about to drop the column `RESPONSIBLE_ID` on the `site` table. All the data in the column will be lost.
  - You are about to drop the column `STREET` on the `site` table. All the data in the column will be lost.
  - You are about to drop the column `STREETNUMBER` on the `site` table. All the data in the column will be lost.
  - You are about to drop the column `ZIPCODE` on the `site` table. All the data in the column will be lost.
  - The primary key for the `user` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `ACTIVE` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `BOX` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `CITY` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `COUNTRY` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `DOB` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `EMAIL` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `FIRSTNAME` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `ID` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `LASTNAME` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `PASSWORD` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `PHONE` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `ROLE` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `SITE_ID` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `STREET` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `STREETNUMBER` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `ZIPCODE` on the `user` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[email]` on the table `User` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `action` to the `Log` table without a default value. This is not possible if the table is not empty.
  - Added the required column `id` to the `Log` table without a default value. This is not possible if the table is not empty.
  - Added the required column `timestamp` to the `Log` table without a default value. This is not possible if the table is not empty.
  - Added the required column `code` to the `Machine` table without a default value. This is not possible if the table is not empty.
  - Added the required column `id` to the `Machine` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `Machine` table without a default value. This is not possible if the table is not empty.
  - Added the required column `productinfo` to the `Machine` table without a default value. This is not possible if the table is not empty.
  - Added the required column `productionstatus` to the `Machine` table without a default value. This is not possible if the table is not empty.
  - Added the required column `status` to the `Machine` table without a default value. This is not possible if the table is not empty.
  - Added the required column `technician_id` to the `Machine` table without a default value. This is not possible if the table is not empty.
  - Made the column `site_id` on table `machine` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `id` to the `Maintenance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `maintenancedate` to the `Maintenance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `reason` to the `Maintenance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `starttime` to the `Maintenance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `status` to the `Maintenance` table without a default value. This is not possible if the table is not empty.
  - Made the column `machine_id` on table `maintenance` required. This step will fail if there are existing NULL values in that column.
  - Made the column `reporter_id` on table `maintenance` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `description` to the `Notification` table without a default value. This is not possible if the table is not empty.
  - Added the required column `id` to the `Notification` table without a default value. This is not possible if the table is not empty.
  - Added the required column `timestamp` to the `Notification` table without a default value. This is not possible if the table is not empty.
  - Added the required column `title` to the `Notification` table without a default value. This is not possible if the table is not empty.
  - Added the required column `city` to the `Site` table without a default value. This is not possible if the table is not empty.
  - Added the required column `country` to the `Site` table without a default value. This is not possible if the table is not empty.
  - Added the required column `id` to the `Site` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `Site` table without a default value. This is not possible if the table is not empty.
  - Added the required column `street` to the `Site` table without a default value. This is not possible if the table is not empty.
  - Added the required column `streetnumber` to the `Site` table without a default value. This is not possible if the table is not empty.
  - Added the required column `zipcode` to the `Site` table without a default value. This is not possible if the table is not empty.
  - Added the required column `city` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `country` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `dob` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `email` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `firstname` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `id` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `lastname` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `password` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `role` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `street` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `streetnumber` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `zipcode` to the `User` table without a default value. This is not possible if the table is not empty.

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
ALTER TABLE `notificationentity_labels` DROP FOREIGN KEY `FK_NotificationEntity_LABELS_NotificationEntity_ID`;

-- DropForeignKey
ALTER TABLE `site` DROP FOREIGN KEY `FK_Site_RESPONSIBLE_ID`;

-- DropForeignKey
ALTER TABLE `user` DROP FOREIGN KEY `FK_User_SITE_ID`;

-- DropIndex
DROP INDEX `FK_Machine_TECHNICIAN_ID` ON `machine`;

-- DropIndex
DROP INDEX `FK_NotificationEntity_LABELS_NotificationEntity_ID` ON `notificationentity_labels`;

-- DropIndex
DROP INDEX `FK_Site_RESPONSIBLE_ID` ON `site`;

-- DropIndex
DROP INDEX `FK_User_SITE_ID` ON `user`;

-- AlterTable
ALTER TABLE `log` DROP PRIMARY KEY,
    DROP COLUMN `ACTION`,
    DROP COLUMN `ID`,
    DROP COLUMN `TIMESTAMP`,
    ADD COLUMN `action` VARCHAR(255) NOT NULL,
    ADD COLUMN `id` INTEGER NOT NULL AUTO_INCREMENT,
    ADD COLUMN `timestamp` DATETIME(6) NOT NULL,
    MODIFY `user_id` INTEGER NOT NULL,
    ADD PRIMARY KEY (`id`);

-- AlterTable
ALTER TABLE `machine` DROP PRIMARY KEY,
    DROP COLUMN `ACTIVE`,
    DROP COLUMN `CODE`,
    DROP COLUMN `ID`,
    DROP COLUMN `LAST_DOWNTIME`,
    DROP COLUMN `NAME`,
    DROP COLUMN `PRODUCTINFO`,
    DROP COLUMN `PRODUCTIONSTATUS`,
    DROP COLUMN `STATUS`,
    DROP COLUMN `TECHNICIAN_ID`,
    ADD COLUMN `active` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `code` VARCHAR(255) NOT NULL,
    ADD COLUMN `id` INTEGER NOT NULL AUTO_INCREMENT,
    ADD COLUMN `last_downtime` DATETIME(6) NULL,
    ADD COLUMN `name` VARCHAR(255) NOT NULL,
    ADD COLUMN `productinfo` VARCHAR(255) NOT NULL,
    ADD COLUMN `productionstatus` VARCHAR(255) NOT NULL,
    ADD COLUMN `status` VARCHAR(255) NOT NULL,
    ADD COLUMN `technician_id` INTEGER NOT NULL,
    MODIFY `site_id` INTEGER NOT NULL,
    ADD PRIMARY KEY (`id`);

-- AlterTable
ALTER TABLE `maintenance` DROP PRIMARY KEY,
    DROP COLUMN `ENDTIME`,
    DROP COLUMN `ID`,
    DROP COLUMN `MAINTENANCEDATE`,
    DROP COLUMN `REASON`,
    DROP COLUMN `REMARKS`,
    DROP COLUMN `STARTTIME`,
    DROP COLUMN `STATUS`,
    ADD COLUMN `endtime` TIME(6) NULL,
    ADD COLUMN `id` INTEGER NOT NULL AUTO_INCREMENT,
    ADD COLUMN `maintenancedate` DATE NOT NULL,
    ADD COLUMN `reason` VARCHAR(255) NOT NULL,
    ADD COLUMN `remarks` VARCHAR(255) NULL,
    ADD COLUMN `starttime` TIME(6) NOT NULL,
    ADD COLUMN `status` VARCHAR(255) NOT NULL,
    MODIFY `machine_id` INTEGER NOT NULL,
    MODIFY `reporter_id` INTEGER NOT NULL,
    ADD PRIMARY KEY (`id`);

-- AlterTable
ALTER TABLE `notification` DROP PRIMARY KEY,
    DROP COLUMN `DESCRIPTION`,
    DROP COLUMN `ID`,
    DROP COLUMN `TIMESTAMP`,
    DROP COLUMN `TITLE`,
    ADD COLUMN `description` VARCHAR(255) NOT NULL,
    ADD COLUMN `id` INTEGER NOT NULL AUTO_INCREMENT,
    ADD COLUMN `isNew` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `isRead` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `timestamp` DATETIME(6) NOT NULL,
    ADD COLUMN `title` VARCHAR(255) NOT NULL,
    MODIFY `site_id` INTEGER NOT NULL,
    ADD PRIMARY KEY (`id`);

-- AlterTable
ALTER TABLE `notificationentity_labels` DROP COLUMN `LABELS`,
    DROP COLUMN `NotificationEntity_ID`,
    ADD COLUMN `NotificationEntity_id` INTEGER NULL,
    ADD COLUMN `labels` VARCHAR(255) NULL;

-- AlterTable
ALTER TABLE `site` DROP PRIMARY KEY,
    DROP COLUMN `ACTIVE`,
    DROP COLUMN `BOX`,
    DROP COLUMN `CITY`,
    DROP COLUMN `COUNTRY`,
    DROP COLUMN `ID`,
    DROP COLUMN `NAME`,
    DROP COLUMN `RESPONSIBLE_ID`,
    DROP COLUMN `STREET`,
    DROP COLUMN `STREETNUMBER`,
    DROP COLUMN `ZIPCODE`,
    ADD COLUMN `active` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `box` VARCHAR(255) NULL,
    ADD COLUMN `city` VARCHAR(255) NOT NULL,
    ADD COLUMN `country` VARCHAR(255) NOT NULL,
    ADD COLUMN `id` INTEGER NOT NULL AUTO_INCREMENT,
    ADD COLUMN `name` VARCHAR(255) NOT NULL,
    ADD COLUMN `responsible_id` INTEGER NULL,
    ADD COLUMN `street` VARCHAR(255) NOT NULL,
    ADD COLUMN `streetnumber` INTEGER NOT NULL,
    ADD COLUMN `zipcode` INTEGER NOT NULL,
    ADD PRIMARY KEY (`id`);

-- AlterTable
ALTER TABLE `user` DROP PRIMARY KEY,
    DROP COLUMN `ACTIVE`,
    DROP COLUMN `BOX`,
    DROP COLUMN `CITY`,
    DROP COLUMN `COUNTRY`,
    DROP COLUMN `DOB`,
    DROP COLUMN `EMAIL`,
    DROP COLUMN `FIRSTNAME`,
    DROP COLUMN `ID`,
    DROP COLUMN `LASTNAME`,
    DROP COLUMN `PASSWORD`,
    DROP COLUMN `PHONE`,
    DROP COLUMN `ROLE`,
    DROP COLUMN `SITE_ID`,
    DROP COLUMN `STREET`,
    DROP COLUMN `STREETNUMBER`,
    DROP COLUMN `ZIPCODE`,
    ADD COLUMN `active` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `box` VARCHAR(255) NULL,
    ADD COLUMN `city` VARCHAR(255) NOT NULL,
    ADD COLUMN `country` VARCHAR(255) NOT NULL,
    ADD COLUMN `dob` DATE NOT NULL,
    ADD COLUMN `email` VARCHAR(255) NOT NULL,
    ADD COLUMN `firstname` VARCHAR(255) NOT NULL,
    ADD COLUMN `id` INTEGER NOT NULL AUTO_INCREMENT,
    ADD COLUMN `lastname` VARCHAR(255) NOT NULL,
    ADD COLUMN `password` VARCHAR(255) NOT NULL,
    ADD COLUMN `phone` VARCHAR(255) NULL,
    ADD COLUMN `role` VARCHAR(255) NOT NULL,
    ADD COLUMN `site_id` INTEGER NULL,
    ADD COLUMN `street` VARCHAR(255) NOT NULL,
    ADD COLUMN `streetnumber` INTEGER NOT NULL,
    ADD COLUMN `zipcode` INTEGER NOT NULL,
    ADD PRIMARY KEY (`id`);

-- CreateIndex
CREATE INDEX `FK_Machine_TECHNICIAN_ID` ON `Machine`(`technician_id`);

-- CreateIndex
CREATE INDEX `FK_NotificationEntity_LABELS_NotificationEntity_id` ON `NotificationEntity_LABELS`(`NotificationEntity_id`);

-- CreateIndex
CREATE INDEX `FK_Site_RESPONSIBLE_ID` ON `Site`(`responsible_id`);

-- CreateIndex
CREATE INDEX `FK_User_SITE_ID` ON `User`(`site_id`);

-- CreateIndex
CREATE UNIQUE INDEX `User_email_key` ON `User`(`email`);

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
