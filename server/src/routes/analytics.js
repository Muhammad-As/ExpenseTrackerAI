const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// Get monthly analytics
router.get('/monthly', protect, async (req, res) => {
  try {
    const { month, year } = req.query;
    const currentDate = new Date();
    const targetMonth = month ? parseInt(month) : currentDate.getMonth() + 1;
    const targetYear = year ? parseInt(year) : currentDate.getFullYear();

    const startDate = new Date(targetYear, targetMonth - 1, 1);
    const endDate = new Date(targetYear, targetMonth, 0);

    const expenses = await Expense.find({
      userId: req.userId,
      date: { $gte: startDate, $lte: endDate },
    });

    const user = await User.findById(req.userId);
    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const remainingBudget = user.monthlyBudget - totalExpenses;

    const categoryWiseSpending = {};
    expenses.forEach(exp => {
      categoryWiseSpending[exp.category] = (categoryWiseSpending[exp.category] || 0) + exp.amount;
    });

    res.json({
      month: targetMonth,
      year: targetYear,
      totalExpenses,
      remainingBudget,
      monthlyBudget: user.monthlyBudget,
      categoryWiseSpending,
      expenseCount: expenses.length,
      averageExpense: expenses.length ? (totalExpenses / expenses.length).toFixed(2) : 0,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get yearly analytics
router.get('/yearly', protect, async (req, res) => {
  try {
    const { year } = req.query;
    const targetYear = year ? parseInt(year) : new Date().getFullYear();

    const startDate = new Date(targetYear, 0, 1);
    const endDate = new Date(targetYear, 11, 31);

    const expenses = await Expense.find({
      userId: req.userId,
      date: { $gte: startDate, $lte: endDate },
    });

    const monthlyData = {};
    const categoryData = {};

    for (let i = 1; i <= 12; i++) {
      monthlyData[i] = 0;
    }

    expenses.forEach(exp => {
      const month = new Date(exp.date).getMonth() + 1;
      monthlyData[month] += exp.amount;
      categoryData[exp.category] = (categoryData[exp.category] || 0) + exp.amount;
    });

    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    res.json({
      year: targetYear,
      totalExpenses,
      monthlyBreakdown: monthlyData,
      categoryBreakdown: categoryData,
      averageMonthly: (totalExpenses / 12).toFixed(2),
      expenseCount: expenses.length,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get category analytics
router.get('/category/:category', protect, async (req, res) => {
  try {
    const { category } = req.params;
    const { month, year } = req.query;

    let filter = { userId: req.userId, category };

    if (month && year) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0);
      filter.date = { $gte: startDate, $lte: endDate };
    }

    const expenses = await Expense.find(filter);
    const totalCategoryExpense = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    res.json({
      category,
      totalExpense: totalCategoryExpense,
      count: expenses.length,
      average: expenses.length ? (totalCategoryExpense / expenses.length).toFixed(2) : 0,
      expenses,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
