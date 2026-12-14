const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
      index: true
    },
    appointmentDate: {
      type: Date,
      required: [true, 'Please provide an appointment date']
    },
    timeSlot: {
      type: String,
      required: [true, 'Please select a time slot']
    },
    reason: {
      type: String,
      required: [true, 'Please state the primary reason or symptoms'],
      trim: true,
      maxlength: 300
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled'],
      default: 'confirmed'
    },
    notes: {
      type: String,
      default: ''
    },
    prescription: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

// Compound index to ensure fast slot queries and double booking checks (Syllabus Topic 5)
appointmentSchema.index({ doctorId: 1, appointmentDate: 1, timeSlot: 1 });

const Appointment = mongoose.model('Appointment', appointmentSchema);
module.exports = Appointment;
