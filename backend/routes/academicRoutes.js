const express = require('express');
const router = express.Router();
const {
  getLiveEvents,
  inspectBuffer,
  runAggregationDemo,
  getSystemRuntime
} = require('../controllers/academicDemoController');

router.get('/events', getLiveEvents);
router.post('/buffer-inspect', inspectBuffer);
router.get('/aggregation-demo', runAggregationDemo);
router.get('/system-runtime', getSystemRuntime);

module.exports = router;
