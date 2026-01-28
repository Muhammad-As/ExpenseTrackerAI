const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const {
  generateSpendingSummary,
  generateSavingSuggestions,
  predictNextMonthExpenses,
} = require('../utils/aiService');

// Get spending summary
router.get('/spending-summary', protect, async (req, res) => {
  try {
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();
    const previousMonth = currentMonth === 1 ? 12 : currentMonth - 1;
    const previousYear = currentMonth === 1 ? currentYear - 1 : currentYear;

    // Get current month expenses
    const currentStartDate = new Date(currentYear, currentMonth - 1, 1);
    const currentEndDate = new Date(currentYear, currentMonth, 0);
    const currentExpenses = await Expense.find({
      userId: req.userId,
      date: { $gte: currentStartDate, $lte: currentEndDate },
    });

    // Get previous month expenses
    const prevStartDate = new Date(previousYear, previousMonth - 1, 1);
    const prevEndDate = new Date(previousYear, previousMonth, 0);
    const previousExpenses = await Expense.find({
      userId: req.userId,
      date: { $gte: prevStartDate, $lte: prevEndDate },
    });

    const summary = await generateSpendingSummary(currentExpenses, previousExpenses);

    res.json({
      summary,
      currentMonth: currentMonth,
      year: currentYear,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get spending suggestions
router.get('/suggestions', protect, async (req, res) => {
  try {
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();

    const startDate = new Date(currentYear, currentMonth - 1, 1);
    const endDate = new Date(currentYear, currentMonth, 0);

    const expenses = await Expense.find({
      userId: req.userId,
      date: { $gte: startDate, $lte: endDate },
    });

    const user = await User.findById(req.userId);
    const suggestions = await generateSavingSuggestions(expenses, user.monthlyBudget);

    res.json({
      suggestions,
      month: currentMonth,
      year: currentYear,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Predict next month expenses
router.get('/predictions', protect, async (req, res) => {
  try {
    // Get last 3 months of expenses
    const currentDate = new Date();
    const threeMonthsAgo = new Date(currentDate.getFullYear(), currentDate.getMonth() - 2, 1);

    const expenses = await Expense.find({
      userId: req.userId,
      date: { $gte: threeMonthsAgo },
    });

    const { predictions, analysis } = await predictNextMonthExpenses(expenses);

    res.json({
      predictions,
      analysis,
      nextMonth: currentDate.getMonth() + 2,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Check and trigger overspending alerts
router.post('/check-alerts', protect, async (req, res) => {
  try {
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();

    const startDate = new Date(currentYear, currentMonth - 1, 1);
    const endDate = new Date(currentYear, currentMonth, 0);

    const expenses = await Expense.find({
      userId: req.userId,
      date: { $gte: startDate, $lte: endDate },
    });

    const user = await User.findById(req.userId);
    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const budgetUsage = (totalExpenses / user.monthlyBudget) * 100;

    const alerts = [];

    if (budgetUsage > 80) {
      alerts.push({
        level: 'danger',
        message: `You've spent ${budgetUsage.toFixed(2)}% of your monthly budget!`,
        category: 'Overall',
      });
    } else if (budgetUsage > 60) {
      alerts.push({
        level: 'warning',
        message: `You've spent ${budgetUsage.toFixed(2)}% of your monthly budget.`,
        category: 'Overall',
      });
    }

    // Category-wise alerts
    const categoryBudgets = {
      Food: user.monthlyBudget * 0.3,
      Rent: user.monthlyBudget * 0.25,
      Travel: user.monthlyBudget * 0.15,
      Shopping: user.monthlyBudget * 0.15,
      Bills: user.monthlyBudget * 0.1,
      Entertainment: user.monthlyBudget * 0.05,
      Healthcare: user.monthlyBudget * 0.05,
      Education: user.monthlyBudget * 0.05,
      Others: user.monthlyBudget * 0.1,
    };

    const categorySpending = {};
    expenses.forEach(exp => {
      categorySpending[exp.category] = (categorySpending[exp.category] || 0) + exp.amount;
    });

    for (const [category, budget] of Object.entries(categoryBudgets)) {
      const spent = categorySpending[category] || 0;
      const percentage = (spent / budget) * 100;
      if (percentage > 100) {
        alerts.push({
          level: 'danger',
          message: `${category} spending exceeded budget by ${(percentage - 100).toFixed(2)}%`,
          category,
        });
      } else if (percentage > 80) {
        alerts.push({
          level: 'warning',
          message: `${category} spending is ${percentage.toFixed(2)}% of budget`,
          category,
        });
      }
    }

    res.json({ alerts, budgetUsage: budgetUsage.toFixed(2) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
