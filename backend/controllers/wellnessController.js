const WellnessLog = require('../models/WellnessLog');
const User = require('../models/User');
const { store, generateId } = require('../config/memoryStore');
const { healthEvents } = require('../services/eventService');
const { streamWellnessCSV } = require('../services/streamService');

const logWellness = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const {
      weight,
      sleepHours,
      sleepQuality,
      waterIntakeMl,
      steps,
      activeMinutes,
      caloriesBurned,
      mood,
      bloodPressure,
      heartRate,
      notes,
      date
    } = req.body;

    const logDate = date ? new Date(date) : new Date();
    const parsedWeight = weight !== undefined && weight !== '' && Number(weight) >= 20 ? Number(weight) : undefined;
    const parsedSleep = sleepHours !== undefined && sleepHours !== '' ? Number(sleepHours) : 7.5;
    const parsedWater = waterIntakeMl !== undefined && waterIntakeMl !== '' ? Number(waterIntakeMl) : 2000;
    const parsedSteps = steps !== undefined && steps !== '' ? Number(steps) : 6000;
    const parsedActive = activeMinutes !== undefined && activeMinutes !== '' ? Number(activeMinutes) : 30;
    const parsedBurned = caloriesBurned !== undefined && caloriesBurned !== '' ? Number(caloriesBurned) : 350;
    const parsedHR = heartRate !== undefined && heartRate !== '' ? Number(heartRate) : 72;

    if (global.isUsingRealMongo) {
      const payload = {
        userId,
        date: logDate,
        sleepHours: parsedSleep,
        sleepQuality: sleepQuality || 'Good',
        waterIntakeMl: parsedWater,
        steps: parsedSteps,
        activeMinutes: parsedActive,
        caloriesBurned: parsedBurned,
        mood: mood || 'Happy',
        bloodPressure: bloodPressure || { systolic: 120, diastolic: 80 },
        heartRate: parsedHR,
        notes: notes || ''
      };
      if (parsedWeight !== undefined) payload.weight = parsedWeight;

      const newLog = await WellnessLog.create(payload);

      if (parsedWeight !== undefined) {
        await User.findByIdAndUpdate(userId, { weight: parsedWeight });
      }

      healthEvents.emit('WELLNESS_LOGGED', {
        userId,
        date: logDate,
        mood,
        waterIntakeMl,
        steps
      });

      return res.status(201).json({
        success: true,
        message: 'Daily wellness metrics logged successfully',
        log: newLog
      });
    } else {
      // Memory Store
      const newLog = {
        _id: generateId(),
        userId: userId.toString(),
        date: logDate.toISOString(),
        weight: Number(weight) || 62,
        sleepHours: Number(sleepHours) || 7.5,
        sleepQuality: sleepQuality || 'Good',
        waterIntakeMl: Number(waterIntakeMl) || 2000,
        waterGlasses: Math.round((Number(waterIntakeMl) || 2000) / 250),
        steps: Number(steps) || 7000,
        activeMinutes: Number(activeMinutes) || 35,
        caloriesBurned: Number(caloriesBurned) || 350,
        mood: mood || 'Happy',
        bloodPressure: bloodPressure || { systolic: 120, diastolic: 80 },
        heartRate: Number(heartRate) || 72,
        notes: notes || '',
        createdAt: new Date().toISOString()
      };

      store.wellnessLogs.unshift(newLog);

      if (weight) {
        const u = store.users.find((user) => user._id.toString() === userId.toString());
        if (u) u.weight = Number(weight);
      }

      healthEvents.emit('WELLNESS_LOGGED', {
        userId,
        date: logDate,
        mood,
        waterIntakeMl,
        steps
      });

      return res.status(201).json({
        success: true,
        message: 'Daily wellness metrics logged successfully',
        log: newLog
      });
    }
  } catch (err) {
    next(err);
  }
};

const getWellnessHistory = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const limit = parseInt(req.query.limit, 10) || 14;

    if (global.isUsingRealMongo) {
      const logs = await WellnessLog.find({ userId })
        .sort({ date: -1 })
        .limit(limit);

      return res.status(200).json({
        success: true,
        count: logs.length,
        logs
      });
    } else {
      const userLogs = store.wellnessLogs
        .filter((l) => l.userId.toString() === userId.toString())
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, limit);

      return res.status(200).json({
        success: true,
        count: userLogs.length,
        logs: userLogs
      });
    }
  } catch (err) {
    next(err);
  }
};

const getWellnessSummary = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;

    if (global.isUsingRealMongo) {
      const summary = await WellnessLog.getWeeklySummary(userId);
      return res.status(200).json({ success: true, summary });
    } else {
      const userLogs = store.wellnessLogs
        .filter((l) => l.userId.toString() === userId.toString())
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 7);

      if (userLogs.length === 0) {
        return res.status(200).json({
          success: true,
          summary: { avgSleep: 7.5, avgWater: 2400, avgSteps: 8500, avgCaloriesBurned: 420, totalEntries: 0 }
        });
      }

      const totalSleep = userLogs.reduce((acc, l) => acc + (l.sleepHours || 0), 0);
      const totalWater = userLogs.reduce((acc, l) => acc + (l.waterIntakeMl || 0), 0);
      const totalSteps = userLogs.reduce((acc, l) => acc + (l.steps || 0), 0);
      const totalCalories = userLogs.reduce((acc, l) => acc + (l.caloriesBurned || 0), 0);

      const summary = {
        avgSleep: Number((totalSleep / userLogs.length).toFixed(1)),
        avgWater: Math.round(totalWater / userLogs.length),
        avgSteps: Math.round(totalSteps / userLogs.length),
        avgCaloriesBurned: Math.round(totalCalories / userLogs.length),
        totalEntries: userLogs.length,
        latestWeight: userLogs[0]?.weight || 62
      };

      return res.status(200).json({ success: true, summary });
    }
  } catch (err) {
    next(err);
  }
};

const exportWellnessCSV = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;

    if (global.isUsingRealMongo) {
      const logs = await WellnessLog.find({ userId }).sort({ date: -1 });
      streamWellnessCSV(logs, res);
    } else {
      const logs = store.wellnessLogs
        .filter((l) => l.userId.toString() === userId.toString())
        .sort((a, b) => new Date(b.date) - new Date(a.date));
      streamWellnessCSV(logs, res);
    }
  } catch (err) {
    next(err);
  }
};

module.exports = {
  logWellness,
  getWellnessHistory,
  getWellnessSummary,
  exportWellnessCSV
};
