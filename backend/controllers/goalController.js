const HealthGoal = require('../models/HealthGoal');
const { store, generateId } = require('../config/memoryStore');
const { healthEvents } = require('../services/eventService');

const getGoals = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;

    if (global.isUsingRealMongo) {
      const goals = await HealthGoal.find({ userId }).sort({ createdAt: -1 });
      return res.status(200).json({ success: true, count: goals.length, goals });
    } else {
      const goals = store.healthGoals.filter((g) => g.userId.toString() === userId.toString());
      return res.status(200).json({ success: true, count: goals.length, goals });
    }
  } catch (err) {
    next(err);
  }
};

const createGoal = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const { title, category, targetValue, currentValue, unit, deadline, reminderTime } = req.body;

    if (!title || !targetValue) {
      return res.status(400).json({ success: false, message: 'Goal title and target value are required' });
    }

    const tVal = Number(targetValue);
    const cVal = Number(currentValue) || 0;
    const pct = tVal > 0 ? Math.min(100, Math.round((cVal / tVal) * 100)) : 0;

    if (global.isUsingRealMongo) {
      const goal = await HealthGoal.create({
        userId,
        title,
        category: category || 'water',
        targetValue: tVal,
        currentValue: cVal,
        unit: unit || 'units',
        deadline: deadline ? new Date(deadline) : null,
        reminderTime: reminderTime || '09:00 AM',
        status: 'in_progress'
      });
      return res.status(201).json({ success: true, message: 'Health goal established successfully', goal });
    } else {
      const goal = {
        _id: generateId(),
        userId: userId.toString(),
        title,
        category: category || 'water',
        targetValue: tVal,
        currentValue: cVal,
        unit: unit || 'units',
        progressPercentage: pct,
        deadline: deadline ? new Date(deadline).toISOString() : null,
        reminderTime: reminderTime || '09:00 AM',
        status: 'in_progress',
        reminderEnabled: true,
        createdAt: new Date().toISOString()
      };
      store.healthGoals.unshift(goal);
      return res.status(201).json({ success: true, message: 'Health goal established successfully', goal });
    }
  } catch (err) {
    next(err);
  }
};

const updateGoalProgress = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user._id || req.user.id;
    const { incrementBy, setValue } = req.body;

    if (global.isUsingRealMongo) {
      const goal = await HealthGoal.findById(id);
      if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });
      if (goal.userId.toString() !== userId.toString()) {
        return res.status(403).json({ success: false, message: 'Unauthorized' });
      }

      if (setValue !== undefined) {
        goal.currentValue = Number(setValue);
      } else if (incrementBy !== undefined) {
        goal.currentValue = Math.max(0, goal.currentValue + Number(incrementBy));
      }

      goal.status = goal.currentValue >= goal.targetValue ? 'completed' : 'in_progress';
      await goal.save();

      healthEvents.emit('GOAL_UPDATED', {
        goalId: goal._id,
        userId,
        title: goal.title,
        progress: goal.progressPercentage
      });

      return res.status(200).json({ success: true, message: 'Goal progress updated', goal });
    } else {
      const goal = store.healthGoals.find((g) => g._id.toString() === id.toString());
      if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });
      if (goal.userId.toString() !== userId.toString()) {
        return res.status(403).json({ success: false, message: 'Unauthorized' });
      }

      if (setValue !== undefined) {
        goal.currentValue = Number(setValue);
      } else if (incrementBy !== undefined) {
        goal.currentValue = Math.max(0, goal.currentValue + Number(incrementBy));
      }

      const pct = goal.targetValue > 0 ? Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100)) : 0;
      goal.progressPercentage = pct;
      goal.status = goal.currentValue >= goal.targetValue ? 'completed' : 'in_progress';

      healthEvents.emit('GOAL_UPDATED', {
        goalId: goal._id,
        userId,
        title: goal.title,
        progress: goal.progressPercentage
      });

      return res.status(200).json({ success: true, message: 'Goal progress updated', goal });
    }
  } catch (err) {
    next(err);
  }
};

const deleteGoal = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user._id || req.user.id;

    if (global.isUsingRealMongo) {
      const goal = await HealthGoal.findById(id);
      if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });
      if (goal.userId.toString() !== userId.toString()) {
        return res.status(403).json({ success: false, message: 'Unauthorized' });
      }
      await goal.deleteOne();
      return res.status(200).json({ success: true, message: 'Goal deleted successfully' });
    } else {
      const index = store.healthGoals.findIndex((g) => g._id.toString() === id.toString());
      if (index === -1) return res.status(404).json({ success: false, message: 'Goal not found' });
      const goal = store.healthGoals[index];
      if (goal.userId.toString() !== userId.toString()) {
        return res.status(403).json({ success: false, message: 'Unauthorized' });
      }
      store.healthGoals.splice(index, 1);
      return res.status(200).json({ success: true, message: 'Goal deleted successfully' });
    }
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getGoals,
  createGoal,
  updateGoalProgress,
  deleteGoal
};
