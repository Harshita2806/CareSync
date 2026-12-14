const NutritionLog = require('../models/NutritionLog');
const { store, generateId } = require('../config/memoryStore');

const logMeal = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const { foodName, mealType, calories, protein, carbs, fat, servingSize, date } = req.body;

    if (!foodName || calories === undefined) {
      return res.status(400).json({ success: false, message: 'Food name and calories are required' });
    }

    const logDate = date ? new Date(date) : new Date();

    if (global.isUsingRealMongo) {
      const meal = await NutritionLog.create({
        userId,
        date: logDate,
        foodName,
        mealType: mealType || 'Breakfast',
        calories: Number(calories),
        protein: Number(protein) || 0,
        carbs: Number(carbs) || 0,
        fat: Number(fat) || 0,
        servingSize: servingSize || '1 serving'
      });
      return res.status(201).json({ success: true, message: 'Meal recorded successfully', meal });
    } else {
      const meal = {
        _id: generateId(),
        userId: userId.toString(),
        date: logDate.toISOString(),
        foodName,
        mealType: mealType || 'Breakfast',
        calories: Number(calories),
        protein: Number(protein) || 0,
        carbs: Number(carbs) || 0,
        fat: Number(fat) || 0,
        servingSize: servingSize || '1 serving',
        createdAt: new Date().toISOString()
      };
      store.nutritionLogs.push(meal);
      return res.status(201).json({ success: true, message: 'Meal recorded successfully', meal });
    }
  } catch (err) {
    next(err);
  }
};

const getMealsByDate = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const queryDate = req.query.date ? new Date(req.query.date) : new Date();

    if (global.isUsingRealMongo) {
      const startOfDay = new Date(new Date(queryDate).setHours(0, 0, 0, 0));
      const endOfDay = new Date(new Date(queryDate).setHours(23, 59, 59, 999));

      const meals = await NutritionLog.find({
        userId,
        date: { $gte: startOfDay, $lte: endOfDay }
      }).sort({ createdAt: 1 });

      const summary = await NutritionLog.getDailySummary(userId, queryDate);

      return res.status(200).json({ success: true, count: meals.length, meals, summary });
    } else {
      const targetDayStr = queryDate.toISOString().split('T')[0];
      const meals = store.nutritionLogs.filter((m) => {
        const isUser = m.userId.toString() === userId.toString();
        const isDay = new Date(m.date).toISOString().split('T')[0] === targetDayStr;
        return isUser && isDay;
      });

      const totalCalories = meals.reduce((acc, m) => acc + (m.calories || 0), 0);
      const totalProtein = Number(meals.reduce((acc, m) => acc + (m.protein || 0), 0).toFixed(1));
      const totalCarbs = Number(meals.reduce((acc, m) => acc + (m.carbs || 0), 0).toFixed(1));
      const totalFat = Number(meals.reduce((acc, m) => acc + (m.fat || 0), 0).toFixed(1));

      const summary = {
        totalCalories,
        totalProtein,
        totalCarbs,
        totalFat,
        itemCount: meals.length
      };

      return res.status(200).json({ success: true, count: meals.length, meals, summary });
    }
  } catch (err) {
    next(err);
  }
};

const deleteMeal = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user._id || req.user.id;

    if (global.isUsingRealMongo) {
      const meal = await NutritionLog.findById(id);
      if (!meal) return res.status(404).json({ success: false, message: 'Meal entry not found' });
      if (meal.userId.toString() !== userId.toString() && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Unauthorized' });
      }
      await meal.deleteOne();
      return res.status(200).json({ success: true, message: 'Meal removed successfully' });
    } else {
      const index = store.nutritionLogs.findIndex((m) => m._id.toString() === id.toString());
      if (index === -1) return res.status(404).json({ success: false, message: 'Meal entry not found' });
      const meal = store.nutritionLogs[index];
      if (meal.userId.toString() !== userId.toString() && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Unauthorized' });
      }
      store.nutritionLogs.splice(index, 1);
      return res.status(200).json({ success: true, message: 'Meal removed successfully' });
    }
  } catch (err) {
    next(err);
  }
};

module.exports = {
  logMeal,
  getMealsByDate,
  deleteMeal
};
