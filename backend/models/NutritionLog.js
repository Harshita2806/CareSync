const mongoose = require('mongoose');

const nutritionLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    date: {
      type: Date,
      default: Date.now,
      required: true
    },
    mealType: {
      type: String,
      required: true,
      enum: ['Breakfast', 'Lunch', 'Dinner', 'Snacks'],
      default: 'Breakfast'
    },
    foodName: {
      type: String,
      required: [true, 'Please enter food or dish name'],
      trim: true
    },
    calories: {
      type: Number,
      required: true,
      min: 0,
      default: 250
    },
    protein: {
      type: Number, // grams
      default: 10,
      min: 0
    },
    carbs: {
      type: Number, // grams
      default: 30,
      min: 0
    },
    fat: {
      type: Number, // grams
      default: 8,
      min: 0
    },
    servingSize: {
      type: String,
      default: '1 serving'
    }
  },
  {
    timestamps: true
  }
);

nutritionLogSchema.index({ userId: 1, date: -1 });

// Static Aggregation for Daily Totals and Macro Split (Syllabus Topic 5: Mongoose Aggregation)
nutritionLogSchema.statics.getDailySummary = async function (userId, targetDate = new Date()) {
  const startOfDay = new Date(targetDate);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(targetDate);
  endOfDay.setHours(23, 59, 59, 999);

  const results = await this.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        date: { $gte: startOfDay, $lte: endOfDay }
      }
    },
    {
      $group: {
        _id: null,
        totalCalories: { $sum: '$calories' },
        totalProtein: { $sum: '$protein' },
        totalCarbs: { $sum: '$carbs' },
        totalFat: { $sum: '$fat' },
        itemCount: { $sum: 1 }
      }
    },
    {
      $project: {
        _id: 0,
        totalCalories: { $round: ['$totalCalories', 0] },
        totalProtein: { $round: ['$totalProtein', 1] },
        totalCarbs: { $round: ['$totalCarbs', 1] },
        totalFat: { $round: ['$totalFat', 1] },
        itemCount: 1
      }
    }
  ]);

  return results[0] || {
    totalCalories: 0,
    totalProtein: 0,
    totalCarbs: 0,
    totalFat: 0,
    itemCount: 0
  };
};

const NutritionLog = mongoose.model('NutritionLog', nutritionLogSchema);
module.exports = NutritionLog;
