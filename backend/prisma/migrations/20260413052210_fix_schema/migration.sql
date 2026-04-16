-- DropForeignKey
ALTER TABLE `mealbooking` DROP FOREIGN KEY `MealBooking_userId_fkey`;

-- DropIndex
DROP INDEX `MealBooking_userId_fkey` ON `mealbooking`;

-- AddForeignKey
ALTER TABLE `MealBooking` ADD CONSTRAINT `MealBooking_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
