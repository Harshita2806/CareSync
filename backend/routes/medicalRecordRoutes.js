const express = require('express');
const router = express.Router();
const {
  uploadRecord,
  getUserRecords,
  deleteRecord,
  getRecordStats
} = require('../controllers/medicalRecordController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.use(protect);

router.post('/upload', upload.single('document'), uploadRecord);
router.get('/', getUserRecords);
router.get('/stats', getRecordStats);
router.delete('/:id', deleteRecord);

module.exports = router;
