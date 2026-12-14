const express = require('express');
const router = express.Router();
const {
  getGoals,
  createGoal,
  updateGoalProgress,
  deleteGoal
} = require('../controllers/goalController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getGoals);
router.post('/', createGoal);
router.patch('/:id/progress', updateGoalProgress);
router.delete('/:id', deleteGoal);

module.exports = router;
