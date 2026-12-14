const mongoose = require('mongoose');

const healthGoalSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    title: {
      type: String,
      required: [true, 'Please specify goal title (e.g. Daily Water Target)'],
      trim: true
    },
    category: {
      type: String,
      enum: ['water', 'steps', 'sleep', 'weight', 'nutrition', 'workout'],
      default: 'water'
    },
    targetValue: {
      type: Number,
      required: true,
      min: 0.1
    },
    currentValue: {
      type: Number,
      default: 0,
      min: 0
    },
    unit: {
      type: String,
      default: 'liters' // e.g. liters, steps, hours, kg, kcal
    },
    deadline: {
      type: Date
    },
    status: {
      type: String,
      enum: ['in_progress', 'completed', 'paused'],
      default: 'in_progress'
    },
    reminderEnabled: {
      type: Boolean,
      default: true
    },
    reminderTime: {
      type: String,
      default: '09:00 AM'
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual: calculate progress percentage dynamically
healthGoalSchema.virtual('progressPercentage').get(function () {
  if (!this.targetValue || this.targetValue <= 0) return 0;
  const pct = (this.currentValue / this.targetValue) * 100;
  return Math.min(100, Math.max(0, Math.round(pct)));
});

const HealthGoal = mongoose.model('HealthGoal', healthGoalSchema);
module.exports = HealthGoal;
