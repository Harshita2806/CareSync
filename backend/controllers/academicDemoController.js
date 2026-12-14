const { recentLiveEvents } = require('../services/eventService');
const { inspectBufferData } = require('../services/streamService');
const WellnessLog = require('../models/WellnessLog');
const { store } = require('../config/memoryStore');

const getLiveEvents = (req, res) => {
  res.status(200).json({
    success: true,
    concept: 'Node.js Core EventEmitter (Topic 2)',
    description: 'Real-time event stream captured via custom EventEmitter listeners',
    count: recentLiveEvents.length,
    events: recentLiveEvents
  });
};

const inspectBuffer = (req, res) => {
  const { inputString } = req.body;
  const targetText = inputString || 'CareSync Patient Health Record 2026';
  const result = inspectBufferData(targetText);

  res.status(200).json({
    success: true,
    concept: 'Node.js Core Buffers & Binary Encoding (Topic 2)',
    analysis: result
  });
};

const runAggregationDemo = async (req, res, next) => {
  try {
    const pipelineDefinition = [
      {
        stage: '$group',
        syntax: "{ $group: { _id: '$mood', avgSleep: { $avg: '$sleepHours' }, avgWater: { $avg: '$waterIntakeMl' }, avgSteps: { $avg: '$steps' }, count: { $sum: 1 } } }",
        purpose: 'Groups wellness documents by emotional mood category and aggregates statistical averages'
      },
      {
        stage: '$project',
        syntax: "{ $project: { mood: '$_id', _id: 0, avgSleep: { $round: ['$avgSleep', 1] }, avgWater: { $round: ['$avgWater', 0] }, avgSteps: { $round: ['$avgSteps', 0] }, count: 1 } }",
        purpose: 'Shapes clean output schema, renames identifier, and rounds decimal precision'
      },
      {
        stage: '$sort',
        syntax: "{ $sort: { count: -1 } }",
        purpose: 'Orders final output records by highest count descending'
      }
    ];

    let aggregatedData = [];

    if (global.isUsingRealMongo) {
      aggregatedData = await WellnessLog.aggregate([
        {
          $group: {
            _id: '$mood',
            avgSleep: { $avg: '$sleepHours' },
            avgWater: { $avg: '$waterIntakeMl' },
            avgSteps: { $avg: '$steps' },
            count: { $sum: 1 }
          }
        },
        {
          $project: {
            mood: '$_id',
            _id: 0,
            avgSleep: { $round: ['$avgSleep', 1] },
            avgWater: { $round: ['$avgWater', 0] },
            avgSteps: { $round: ['$avgSteps', 0] },
            count: 1
          }
        },
        { $sort: { count: -1 } }
      ]);
    } else {
      // Simulate MongoDB Aggregation Pipeline execution over store
      const grouped = {};
      store.wellnessLogs.forEach((log) => {
        const mood = log.mood || 'Calm';
        if (!grouped[mood]) {
          grouped[mood] = { totalSleep: 0, totalWater: 0, totalSteps: 0, count: 0 };
        }
        grouped[mood].totalSleep += log.sleepHours || 0;
        grouped[mood].totalWater += log.waterIntakeMl || 0;
        grouped[mood].totalSteps += log.steps || 0;
        grouped[mood].count += 1;
      });

      aggregatedData = Object.keys(grouped).map((mood) => ({
        mood,
        avgSleep: Number((grouped[mood].totalSleep / grouped[mood].count).toFixed(1)),
        avgWater: Math.round(grouped[mood].totalWater / grouped[mood].count),
        avgSteps: Math.round(grouped[mood].totalSteps / grouped[mood].count),
        count: grouped[mood].count
      })).sort((a, b) => b.count - a.count);
    }

    res.status(200).json({
      success: true,
      concept: 'MongoDB & Mongoose Aggregation Framework (Topic 5)',
      pipelineStages: pipelineDefinition,
      aggregatedData
    });
  } catch (err) {
    next(err);
  }
};

const getSystemRuntime = (req, res) => {
  const mem = process.memoryUsage();
  res.status(200).json({
    success: true,
    concept: 'Node.js Core Runtime, Global Objects & Event Loop (Topic 2)',
    nodeVersion: process.version,
    platform: process.platform,
    arch: process.arch,
    pid: process.pid,
    uptimeSeconds: Math.round(process.uptime()),
    memoryUsageMB: {
      rss: (mem.rss / 1024 / 1024).toFixed(2),
      heapTotal: (mem.heapTotal / 1024 / 1024).toFixed(2),
      heapUsed: (mem.heapUsed / 1024 / 1024).toFixed(2),
      external: (mem.external / 1024 / 1024).toFixed(2)
    },
    databaseStatus: global.isUsingRealMongo ? 'Connected to MongoDB (Mongoose)' : 'Active Memory DataStore (Zero-setup Fallback)',
    environment: process.env.NODE_ENV || 'development'
  });
};

module.exports = {
  getLiveEvents,
  inspectBuffer,
  runAggregationDemo,
  getSystemRuntime
};
