const mongoose = require('mongoose');

const wellnessLogSchema = new mongoose.Schema(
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
    weight: {
      type: Number, // kg
      min: 20,
      max: 300
    },
    sleepHours: {
      type: Number, // hours (e.g. 7.5)
      min: 0,
      max: 24,
      default: 7
    },
    sleepQuality: {
      type: String,
      enum: ['Poor', 'Fair', 'Good', 'Excellent'],
      default: 'Good'
    },
    waterIntakeMl: {
      type: Number, // in ml (e.g. 2500)
      min: 0,
      default: 2000
    },
    steps: {
      type: Number,
      min: 0,
      default: 6000
    },
    activeMinutes: {
      type: Number,
      min: 0,
      default: 30
    },
    caloriesBurned: {
      type: Number,
      min: 0,
      default: 350
    },
    mood: {
      type: String,
      enum: ['Energetic', 'Happy', 'Calm', 'Neutral', 'Tired', 'Stressed', 'Sick'],
      default: 'Happy'
    },
    bloodPressure: {
      systolic: { type: Number, default: 120 },
      diastolic: { type: Number, default: 80 }
    },
    heartRate: {
      type: Number,
      default: 72
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 300
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Compound Index for fast user timeline querying (Syllabus Topic 5: Compound Indexes)
wellnessLogSchema.index({ userId: 1, date: -1 });

// Virtual: Convert ml to standard 250ml glasses
wellnessLogSchema.virtual('waterGlasses').get(function () {
  return Math.round((this.waterIntakeMl || 0) / 250);
});

// Static Method: Mongoose Aggregation Pipeline for 7-day Health Metrics (Syllabus Topic 5: Aggregation)
wellnessLogSchema.statics.getWeeklySummary = async function (userId) {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const results = await this.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        date: { $gte: sevenDaysAgo }
      }
    },
    {
      $group: {
        _id: null,
        avgSleep: { $avg: '$sleepHours' },
        avgWater: { $avg: '$waterIntakeMl' },
        avgSteps: { $avg: '$steps' },
        avgCaloriesBurned: { $avg: '$caloriesBurned' },
        totalEntries: { $sum: 1 },
        latestWeight: { $last: '$weight' },
        minSleep: { $min: '$sleepHours' },
        maxSleep: { $max: '$sleepHours' }
      }
    },
    {
      $project: {
        _id: 0,
        avgSleep: { $round: ['$avgSleep', 1] },
        avgWater: { $round: ['$avgWater', 0] },
        avgSteps: { $round: ['$avgSteps', 0] },
        avgCaloriesBurned: { $round: ['$avgCaloriesBurned', 0] },
        totalEntries: 1,
        latestWeight: 1,
        minSleep: 1,
        maxSleep: 1
      }
    }
  ]);

  return results[0] || {
    avgSleep: 7.0,
    avgWater: 2200,
    avgSteps: 7500,
    avgCaloriesBurned: 400,
    totalEntries: 0
  };
};

const WellnessLog = mongoose.model('WellnessLog', wellnessLogSchema);
module.exports = WellnessLog;
