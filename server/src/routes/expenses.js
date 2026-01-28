const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { categorizeExpense } = require('../utils/aiService');

// Get all expenses
router.get('/', protect, async (req, res) => {
  try {
    const { month, year, category } = req.query;
    const filter = { userId: req.userId };

    if (month && year) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0);
      filter.date = { $gte: startDate, $lte: endDate };
    } else if (year) {
      const startDate = new Date(year, 0, 1);
      const endDate = new Date(year, 11, 31);
      filter.date = { $gte: startDate, $lte: endDate };
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    const expenses = await Expense.find(filter).sort({ date: -1 });
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get expense by ID
router.get('/:id', protect, async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    if (expense.userId.toString() !== req.userId) {
      return res.status(403).json({ error: 'Not authorized to access this expense' });
    }

    res.json(expense);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create expense
router.post('/', protect, async (req, res) => {
  try {
    const { amount, category, description, date, notes, paymentMethod, tags } = req.body;

    // Validation
    if (!amount || !description) {
      return res.status(400).json({ error: 'Amount and description are required' });
    }

    // AI-based categorization if not provided
    let finalCategory = category;
    let aiCategory = null;
    if (!category) {
      aiCategory = await categorizeExpense(description);
      finalCategory = aiCategory;
    }

    const expense = await Expense.create({
      userId: req.userId,
      amount,
      category: finalCategory,
      description,
      date: date || new Date(),
      notes,
      paymentMethod: paymentMethod || 'Cash',
      tags: tags || [],
      aiCategory,
    });

    res.status(201).json(expense);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update expense
router.put('/:id', protect, async (req, res) => {
  try {
    let expense = await Expense.findById(req.params.id);
    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    if (expense.userId.toString() !== req.userId) {
      return res.status(403).json({ error: 'Not authorized to update this expense' });
    }

    const { amount, category, description, date, notes, paymentMethod, tags } = req.body;

    if (amount) expense.amount = amount;
    if (category) expense.category = category;
    if (description) expense.description = description;
    if (date) expense.date = date;
    if (notes) expense.notes = notes;
    if (paymentMethod) expense.paymentMethod = paymentMethod;
    if (tags) expense.tags = tags;

    await expense.save();
    res.json(expense);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete expense
router.delete('/:id', protect, async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    if (expense.userId.toString() !== req.userId) {
      return res.status(403).json({ error: 'Not authorized to delete this expense' });
    }

    await Expense.findByIdAndDelete(req.params.id);
    res.json({ message: 'Expense deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
