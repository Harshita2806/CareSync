const EventEmitter = require('events');
const SystemEventLog = require('../models/SystemEventLog');

class HealthAppEventEmitter extends EventEmitter {}

const healthEvents = new HealthAppEventEmitter();

// Limit max listeners to prevent memory leak warnings
healthEvents.setMaxListeners(20);

// In-memory ring buffer of the most recent events for live UI visualization
const recentLiveEvents = [];
const MAX_LIVE_EVENTS = 50;

const logSystemEvent = async (eventType, userId, payload = {}) => {
  const eventRecord = {
    id: Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
    eventType,
    userId,
    payload,
    timestamp: new Date()
  };

  recentLiveEvents.unshift(eventRecord);
  if (recentLiveEvents.length > MAX_LIVE_EVENTS) {
    recentLiveEvents.pop();
  }

  // Asynchronously persist to database
  try {
    await SystemEventLog.create({
      eventType,
      userId: userId || null,
      payload
    });
  } catch (err) {
    console.error('[EventEmitter Error] Failed to persist event log:', err.message);
  }
};

// Register core event listeners (Syllabus Topic 2: Node.js EventEmitter)
healthEvents.on('USER_REGISTERED', (data) => {
  console.log(`[Event: USER_REGISTERED] New user: ${data.email} (${data.role})`);
  logSystemEvent('USER_REGISTERED', data.userId, data);
});

healthEvents.on('WELLNESS_LOGGED', (data) => {
  console.log(`[Event: WELLNESS_LOGGED] User ${data.userId} logged mood: ${data.mood}, water: ${data.waterIntakeMl}ml`);
  logSystemEvent('WELLNESS_LOGGED', data.userId, data);
});

healthEvents.on('APPOINTMENT_BOOKED', (data) => {
  console.log(`[Event: APPOINTMENT_BOOKED] Doctor ${data.doctorId} booked for ${data.date} ${data.timeSlot}`);
  logSystemEvent('APPOINTMENT_BOOKED', data.userId, data);
});

healthEvents.on('RECORD_UPLOADED', (data) => {
  console.log(`[Event: RECORD_UPLOADED] User ${data.userId} uploaded ${data.category}: ${data.title}`);
  logSystemEvent('RECORD_UPLOADED', data.userId, data);
});

healthEvents.on('GOAL_UPDATED', (data) => {
  console.log(`[Event: GOAL_UPDATED] User ${data.userId} updated goal ${data.title}: ${data.progress}%`);
  logSystemEvent('GOAL_UPDATED', data.userId, data);
});

module.exports = {
  healthEvents,
  recentLiveEvents,
  logSystemEvent
};
