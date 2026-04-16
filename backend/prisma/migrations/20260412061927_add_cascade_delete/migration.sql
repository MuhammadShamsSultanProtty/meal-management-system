-- DropForeignKey
ALTER TABLE `mealbooking` DROP FOREIGN KEY `MealBooking_mealId_fkey`;

-- DropIndex
DROP INDEX `MealBooking_mealId_fkey` ON `mealbooking`;

-- AddForeignKey
ALTER TABLE `MealBooking` ADD CONSTRAINT `MealBooking_mealId_fkey` FOREIGN KEY (`mealId`) REFERENCES `Meal`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
