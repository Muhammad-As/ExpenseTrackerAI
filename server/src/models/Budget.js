const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    month: {
      type: Date,
      required: true,
    },
    totalBudget: {
      type: Number,
      required: true,
      min: 0,
    },
    categoryBudgets: {
      Food: { type: Number, default: 0 },
      Rent: { type: Number, default: 0 },
      Travel: { type: Number, default: 0 },
      Shopping: { type: Number, default: 0 },
      Bills: { type: Number, default: 0 },
      Entertainment: { type: Number, default: 0 },
      Healthcare: { type: Number, default: 0 },
      Education: { type: Number, default: 0 },
      Others: { type: Number, default: 0 },
    },
    alerts: [
      {
        category: String,
        percentage: Number,
        triggered: Boolean,
        triggeredAt: Date,
      },
    ],
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

budgetSchema.index({ userId: 1, month: -1 });

module.exports = mongoose.model('Budget', budgetSchema);
