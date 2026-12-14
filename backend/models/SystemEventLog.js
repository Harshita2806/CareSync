const mongoose = require('mongoose');

const systemEventLogSchema = new mongoose.Schema(
  {
    eventType: {
      type: String,
      required: true,
      index: true
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    payload: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    ipAddress: {
      type: String,
      default: '127.0.0.1'
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

systemEventLogSchema.index({ timestamp: -1 });

const SystemEventLog = mongoose.model('SystemEventLog', systemEventLogSchema);
module.exports = SystemEventLog;
