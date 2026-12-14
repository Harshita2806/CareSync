const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    name: {
      type: String,
      required: [true, 'Please provide doctor name'],
      trim: true
    },
    specialty: {
      type: String,
      required: [true, 'Please specify medical specialty'],
      enum: [
        'Cardiology',
        'Dermatology',
        'General Medicine',
        'Neurology',
        'Orthopedics',
        'Pediatrics',
        'Psychiatry',
        'Endocrinology',
        'Gynecology'
      ]
    },
    qualifications: {
      type: String,
      default: 'MBBS, MD'
    },
    experienceYears: {
      type: Number,
      required: true,
      min: 0,
      default: 5
    },
    hospital: {
      type: String,
      required: true,
      default: 'CareSync Central Medical Center'
    },
    consultationFee: {
      type: Number,
      required: true,
      min: 0,
      default: 500
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: 4.8
    },
    reviewsCount: {
      type: Number,
      default: 42
    },
    about: {
      type: String,
      default: 'Experienced healthcare specialist committed to compassionate, patient-centered clinical care.'
    },
    availableDays: {
      type: [String],
      default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
    },
    timeSlots: {
      type: [String],
      default: [
        '09:00 AM',
        '10:00 AM',
        '11:00 AM',
        '02:00 PM',
        '03:00 PM',
        '04:00 PM',
        '05:00 PM'
      ]
    },
    contactEmail: {
      type: String,
      default: ''
    },
    phone: {
      type: String,
      default: ''
    },
    avatar: {
      type: String,
      default: ''
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Compound Index for specialty lookup and top rated sorting (Syllabus Topic 5)
doctorSchema.index({ specialty: 1, rating: -1 });

doctorSchema.statics.findBySpecialty = function (specialty) {
  const query = specialty && specialty !== 'All' ? { specialty, isActive: true } : { isActive: true };
  return this.find(query).sort({ rating: -1 });
};

const Doctor = mongoose.model('Doctor', doctorSchema);
module.exports = Doctor;
