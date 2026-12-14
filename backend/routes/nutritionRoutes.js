const express = require('express');
const router = express.Router();
const {
  logMeal,
  getMealsByDate,
  deleteMeal
} = require('../controllers/nutritionController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/meals', logMeal);
router.get('/meals', getMealsByDate);
router.delete('/meals/:id', deleteMeal);

module.exports = router;
