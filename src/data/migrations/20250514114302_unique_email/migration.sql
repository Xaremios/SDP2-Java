-- CreateTable
CREATE TABLE `Log` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `action` VARCHAR(255) NOT NULL,
    `timestamp` DATETIME(6) NOT NULL,
    `user_id` INTEGER NOT NULL,

    INDEX `FK_Log_user_id`(`user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Machine` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `active` BOOLEAN NOT NULL DEFAULT false,
    `code` VARCHAR(255) NOT NULL,
    `image` LONGBLOB NULL,
    `image_name` VARCHAR(255) NULL,
    `last_downtime` DATETIME(6) NULL,
    `name` VARCHAR(255) NOT NULL,
    `productinfo` VARCHAR(255) NOT NULL,
    `productionstatus` VARCHAR(255) NOT NULL,
    `status` VARCHAR(255) NOT NULL,
    `site_id` INTEGER NOT NULL,
    `technician_id` INTEGER NOT NULL,
    `x` DOUBLE NULL,
    `y` DOUBLE NULL,

    INDEX `FK_Machine_TECHNICIAN_ID`(`technician_id`),
    INDEX `FK_Machine_site_id`(`site_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Maintenance` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `endtime` TIME(6) NULL,
    `maintenancedate` DATE NOT NULL,
    `reason` VARCHAR(255) NOT NULL,
    `remarks` VARCHAR(255) NULL,
    `report` LONGBLOB NULL,
    `starttime` TIME(6) NOT NULL,
    `status` VARCHAR(255) NOT NULL,
    `machine_id` INTEGER NOT NULL,
    `reporter_id` INTEGER NOT NULL,

    INDEX `FK_Maintenance_machine_id`(`machine_id`),
    INDEX `FK_Maintenance_reporter_id`(`reporter_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Notification` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `description` VARCHAR(255) NOT NULL,
    `timestamp` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `title` VARCHAR(255) NOT NULL,
    `isRead` BOOLEAN NOT NULL DEFAULT false,
    `isNew` BOOLEAN NOT NULL DEFAULT true,
    `site_id` INTEGER NOT NULL,

    INDEX `FK_Notification_site_id`(`site_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `NotificationEntity_LABELS` (
    `NotificationEntity_id` INTEGER NULL,
    `labels` VARCHAR(255) NULL,

    INDEX `FK_NotificationEntity_LABELS_NotificationEntity_id`(`NotificationEntity_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Site` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `name` VARCHAR(255) NOT NULL,
    `box` VARCHAR(255) NULL,
    `city` VARCHAR(255) NOT NULL,
    `country` VARCHAR(255) NOT NULL,
    `street` VARCHAR(255) NOT NULL,
    `streetnumber` INTEGER NOT NULL,
    `zipcode` INTEGER NOT NULL,
    `responsible_id` INTEGER NULL,

    INDEX `FK_Site_RESPONSIBLE_ID`(`responsible_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `User` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `active` BOOLEAN NOT NULL DEFAULT false,
    `dob` DATE NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `firstname` VARCHAR(255) NOT NULL,
    `lastname` VARCHAR(255) NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(255) NULL,
    `role` VARCHAR(255) NOT NULL,
    `box` VARCHAR(255) NULL,
    `city` VARCHAR(255) NOT NULL,
    `country` VARCHAR(255) NOT NULL,
    `street` VARCHAR(255) NOT NULL,
    `streetnumber` INTEGER NOT NULL,
    `zipcode` INTEGER NOT NULL,
    `site_id` INTEGER NULL,

    INDEX `FK_User_SITE_ID`(`site_id`),
    UNIQUE INDEX `User_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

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
