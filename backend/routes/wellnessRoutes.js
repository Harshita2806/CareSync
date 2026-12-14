const express = require('express');
const router = express.Router();
const {
  logWellness,
  getWellnessHistory,
  getWellnessSummary,
  exportWellnessCSV
} = require('../controllers/wellnessController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/', logWellness);
router.get('/history', getWellnessHistory);
router.get('/summary', getWellnessSummary);
router.get('/export/csv', exportWellnessCSV);

module.exports = router;
