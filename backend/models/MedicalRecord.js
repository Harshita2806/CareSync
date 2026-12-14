const mongoose = require('mongoose');

const medicalRecordSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    title: {
      type: String,
      required: [true, 'Please provide record title (e.g. Complete Blood Count)'],
      trim: true
    },
    category: {
      type: String,
      required: true,
      enum: [
        'Lab Report',
        'Prescription',
        'Radiology/Scan',
        'Discharge Summary',
        'Vaccination',
        'Other'
      ],
      default: 'Lab Report'
    },
    doctorName: {
      type: String,
      default: 'Attending Physician'
    },
    issueDate: {
      type: Date,
      default: Date.now
    },
    fileName: {
      type: String,
      required: true
    },
    fileUrl: {
      type: String,
      required: true
    },
    fileSize: {
      type: Number, // in bytes
      default: 0
    },
    mimeType: {
      type: String,
      default: 'application/pdf'
    },
    notes: {
      type: String,
      default: ''
    },
    tags: {
      type: [String],
      default: []
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Compound Index for user-scoped category filtering (Syllabus Topic 5)
medicalRecordSchema.index({ userId: 1, category: 1, issueDate: -1 });

// Virtual: formatted file size
medicalRecordSchema.virtual('formattedSize').get(function () {
  if (!this.fileSize) return '0 KB';
  const kb = this.fileSize / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
});

const MedicalRecord = mongoose.model('MedicalRecord', medicalRecordSchema);
module.exports = MedicalRecord;
