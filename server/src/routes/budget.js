const express = require('express');
const router = express.Router();
const Budget = require('../models/Budget');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// Get or create monthly budget
router.get('/monthly', protect, async (req, res) => {
  try {
    const { month, year } = req.query;
    const currentDate = new Date();
    const targetMonth = month ? parseInt(month) : currentDate.getMonth() + 1;
    const targetYear = year ? parseInt(year) : currentDate.getFullYear();

    const monthDate = new Date(targetYear, targetMonth - 1, 1);

    let budget = await Budget.findOne({
      userId: req.userId,
      month: monthDate,
    });

    if (!budget) {
      const user = await User.findById(req.userId);
      budget = await Budget.create({
        userId: req.userId,
        month: monthDate,
        totalBudget: user.monthlyBudget,
        categoryBudgets: {
          Food: user.monthlyBudget * 0.3,
          Rent: user.monthlyBudget * 0.25,
          Travel: user.monthlyBudget * 0.15,
          Shopping: user.monthlyBudget * 0.15,
          Bills: user.monthlyBudget * 0.1,
          Entertainment: user.monthlyBudget * 0.05,
          Healthcare: user.monthlyBudget * 0.05,
          Education: user.monthlyBudget * 0.05,
          Others: user.monthlyBudget * 0.1,
        },
      });
    }

    res.json(budget);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update budget
router.put('/:id', protect, async (req, res) => {
  try {
    const { totalBudget, categoryBudgets } = req.body;

    const budget = await Budget.findByIdAndUpdate(
      req.params.id,
      {
        totalBudget,
        categoryBudgets,
      },
      { new: true }
    );

    res.json(budget);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
