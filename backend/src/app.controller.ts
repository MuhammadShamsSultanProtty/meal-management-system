import { Controller, Get, Post, Body, Param, Delete, Put } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

@Controller()
export class AppController {
  constructor(private prisma: PrismaService) {}

  @Get()
  getHello(): string {
    return 'Meal Management System - কর্মসংস্থান ব্যাংক';
  }

  // ========== ইউজার ==========
  @Get('users')
  async getUsers() {
    return this.prisma.user.findMany();
  }

  // ========== মিল ==========
  @Post('create-meal')
  async createMeal(@Body() body: { date: string }) {
    return this.prisma.meal.create({
      data: {
        date: new Date(body.date),
      },
    });
  }

  @Get('meals')
  async getMeals() {
    return this.prisma.meal.findMany({
      include: { bookings: true },
    });
  }

  // ========== মিল বুকিং ==========
  @Post('book-meal')
  async bookMeal(@Body() body: { userId: number; mealId: number; quantity: number }) {
    const booking = await this.prisma.mealBooking.create({
      data: {
        userId: body.userId,
        mealId: body.mealId,
        quantity: body.quantity,
      },
    });

    const meal = await this.prisma.meal.findUnique({
      where: { id: body.mealId },
      include: { bookings: true },
    });

    if (meal) {
      const totalMeals = meal.bookings.reduce((sum, b) => sum + b.quantity, 0);
      await this.prisma.meal.update({
        where: { id: body.mealId },
        data: { totalMeals: totalMeals },
      });
    }

    return { message: 'মিল বুকিং সফল!', booking };
  }
// ========== বুকিং বাতিল ==========
@Delete('cancel-booking/:bookingId')
async cancelBooking(@Param('bookingId') bookingId: string) {
  return this.prisma.mealBooking.delete({
    where: { id: parseInt(bookingId) },
  });
}
  @Get('meal-bookings/:mealId')
  async getMealBookings(@Param('mealId') mealId: string) {
    return this.prisma.mealBooking.findMany({
      where: { mealId: parseInt(mealId) },
      include: { user: true },
    });
  }

// ========== মিল ডিলিট ==========
@Delete('delete-meal/:id')
async deleteMeal(@Param('id') id: string) {
  console.log('ডিলিট রিকোয়েস্ট পেয়েছি, মিল আইডি:', id);
  const deleted = await this.prisma.meal.delete({
    where: { id: parseInt(id) },
  });
  console.log('ডিলিট হয়েছে:', deleted);
  return { message: 'মিল ডিলিট সফল', deleted };
}

  // ========== এক্সপেন্স (খরচ) ==========
  @Post('add-expense')
  async addExpense(@Body() body: { date: string; category: string; itemName: string; quantity: string; price: number; note?: string }) {
    const total = body.price;
    return this.prisma.expense.create({
      data: {
        date: new Date(body.date),
        category: body.category,
        itemName: body.itemName,
        quantity: body.quantity,
        price: body.price,
        total: total,
        note: body.note,
      },
    });
  }

  @Get('expenses')
  async getExpenses() {
    return this.prisma.expense.findMany({
      orderBy: { date: 'desc' },
    });
  }

  @Get('expenses-by-date/:date')
  async getExpensesByDate(@Param('date') date: string) {
    const startDate = new Date(date);
    const endDate = new Date(date);
    endDate.setDate(endDate.getDate() + 1);
    
    return this.prisma.expense.findMany({
      where: {
        date: {
          gte: startDate,
          lt: endDate,
        },
      },
    });
  }

  // ========== এক্সপেন্স ডিলিট ও আপডেট ==========
  @Delete('delete-expense/:id')
  async deleteExpense(@Param('id') id: string) {
    return this.prisma.expense.delete({
      where: { id: parseInt(id) },
    });
  }

  @Put('update-expense/:id')
  async updateExpense(@Param('id') id: string, @Body() body: { date: string; category: string; itemName: string; quantity: string; price: number }) {
    const total = body.price;
    return this.prisma.expense.update({
      where: { id: parseInt(id) },
      data: {
        date: new Date(body.date),
        category: body.category,
        itemName: body.itemName,
        quantity: body.quantity,
        price: body.price,
        total: total,
      },
    });
  }
  // ========== রিপোর্ট ==========
@Get('report/:month/:year')
async getReport(@Param('month') month: string, @Param('year') year: string) {
  const startDate = new Date(`${year}-${month}-01`);
  const endDate = new Date(`${year}-${month}-31`);
  endDate.setDate(endDate.getDate() + 1);
  
  // মোট খরচ
  const expenses = await this.prisma.expense.findMany({
    where: {
      date: { gte: startDate, lt: endDate },
    },
  });
  const totalCost = expenses.reduce((sum, exp) => sum + exp.total, 0);
  
  // মোট মিল
  const meals = await this.prisma.meal.findMany({
    where: {
      date: { gte: startDate, lt: endDate },
    },
    include: { bookings: true },
  });
  const totalMeals = meals.reduce((sum, meal) => sum + meal.totalMeals, 0);
  const mealRate = totalMeals > 0 ? totalCost / totalMeals : 0;
  
  // ক্যাটাগরি ভিত্তিক খরচ
  const categoryWise = {};
  expenses.forEach(exp => {
    categoryWise[exp.category] = (categoryWise[exp.category] || 0) + exp.total;
  });
  
  // দৈনিক খরচ
  const dailyExpenses = {};
  expenses.forEach(exp => {
    const dateStr = new Date(exp.date).toLocaleDateString('bn-BD');
    dailyExpenses[dateStr] = (dailyExpenses[dateStr] || 0) + exp.total;
  });
  
  return {
    month, year,
    totalCost, totalMeals,
    mealRate: Math.round(mealRate * 100) / 100,
    categoryWise, dailyExpenses,
    expenseCount: expenses.length,
    mealCount: meals.length,
  };
}
}