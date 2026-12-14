const MedicalRecord = require('../models/MedicalRecord');
const path = require('path');
const fs = require('fs');
const { store, generateId } = require('../config/memoryStore');
const { healthEvents } = require('../services/eventService');

const uploadRecord = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a medical document file' });
    }

    const { title, category, doctorName, issueDate, notes, tags } = req.body;
    if (!title) {
      return res.status(400).json({ success: false, message: 'Document title is required' });
    }

    let parsedTags = [];
    if (tags) {
      parsedTags = Array.isArray(tags) ? tags : tags.split(',').map((t) => t.trim());
    }

    const fileUrl = `/uploads/${req.file.filename}`;
    const kb = req.file.size / 1024;
    const formattedSize = kb < 1024 ? `${Math.round(kb)} KB` : `${(kb / 1024).toFixed(1)} MB`;

    if (global.isUsingRealMongo) {
      const record = await MedicalRecord.create({
        userId,
        title,
        category: category || 'Lab Report',
        doctorName: doctorName || 'Attending Physician',
        issueDate: issueDate ? new Date(issueDate) : new Date(),
        fileName: req.file.filename,
        fileUrl,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
        notes: notes || '',
        tags: parsedTags
      });

      healthEvents.emit('RECORD_UPLOADED', {
        recordId: record._id,
        userId,
        title: record.title,
        category: record.category
      });

      return res.status(201).json({
        success: true,
        message: 'Medical document uploaded and categorized successfully',
        record
      });
    } else {
      const record = {
        _id: generateId(),
        userId: userId.toString(),
        title,
        category: category || 'Lab Report',
        doctorName: doctorName || 'Attending Physician',
        issueDate: (issueDate ? new Date(issueDate) : new Date()).toISOString(),
        fileName: req.file.filename,
        fileUrl,
        fileSize: req.file.size,
        formattedSize,
        mimeType: req.file.mimetype,
        notes: notes || '',
        tags: parsedTags,
        createdAt: new Date().toISOString()
      };

      store.medicalRecords.unshift(record);

      healthEvents.emit('RECORD_UPLOADED', {
        recordId: record._id,
        userId,
        title: record.title,
        category: record.category
      });

      return res.status(201).json({
        success: true,
        message: 'Medical document uploaded and categorized successfully',
        record
      });
    }
  } catch (err) {
    next(err);
  }
};

const getUserRecords = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const { category, search } = req.query;

    if (global.isUsingRealMongo) {
      let query = { userId };
      if (category && category !== 'All') query.category = category;
      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { doctorName: { $regex: search, $options: 'i' } },
          { tags: { $in: [new RegExp(search, 'i')] } }
        ];
      }

      const records = await MedicalRecord.find(query).sort({ issueDate: -1 });
      return res.status(200).json({ success: true, count: records.length, records });
    } else {
      let records = store.medicalRecords.filter(
        (r) => r.userId.toString() === userId.toString()
      );

      if (category && category !== 'All') {
        records = records.filter((r) => r.category.toLowerCase() === category.toLowerCase());
      }

      if (search) {
        const q = search.toLowerCase();
        records = records.filter(
          (r) =>
            r.title.toLowerCase().includes(q) ||
            r.doctorName.toLowerCase().includes(q) ||
            r.tags.some((t) => t.toLowerCase().includes(q))
        );
      }

      records.sort((a, b) => new Date(b.issueDate) - new Date(a.issueDate));
      return res.status(200).json({ success: true, count: records.length, records });
    }
  } catch (err) {
    next(err);
  }
};

const deleteRecord = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user._id || req.user.id;

    if (global.isUsingRealMongo) {
      const record = await MedicalRecord.findById(id);
      if (!record) return res.status(404).json({ success: false, message: 'Record not found' });
      if (record.userId.toString() !== userId.toString() && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Unauthorized' });
      }

      const filePath = path.join(__dirname, '../uploads', record.fileName);
      if (fs.existsSync(filePath)) {
        try { fs.unlinkSync(filePath); } catch (e) {}
      }

      await record.deleteOne();
      return res.status(200).json({ success: true, message: 'Record deleted successfully' });
    } else {
      const index = store.medicalRecords.findIndex((r) => r._id.toString() === id.toString());
      if (index === -1) return res.status(404).json({ success: false, message: 'Record not found' });

      const record = store.medicalRecords[index];
      if (record.userId.toString() !== userId.toString() && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Unauthorized' });
      }

      const filePath = path.join(__dirname, '../uploads', record.fileName);
      if (fs.existsSync(filePath)) {
        try { fs.unlinkSync(filePath); } catch (e) {}
      }

      store.medicalRecords.splice(index, 1);
      return res.status(200).json({ success: true, message: 'Record deleted successfully' });
    }
  } catch (err) {
    next(err);
  }
};

const getRecordStats = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;

    if (global.isUsingRealMongo) {
      const stats = await MedicalRecord.aggregate([
        { $match: { userId } },
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]);
      return res.status(200).json({ success: true, stats });
    } else {
      const userRecords = store.medicalRecords.filter(
        (r) => r.userId.toString() === userId.toString()
      );
      const counts = {};
      userRecords.forEach((r) => {
        counts[r.category] = (counts[r.category] || 0) + 1;
      });
      const stats = Object.keys(counts).map((cat) => ({ _id: cat, count: counts[cat] }));
      return res.status(200).json({ success: true, stats });
    }
  } catch (err) {
    next(err);
  }
};

module.exports = {
  uploadRecord,
  getUserRecords,
  deleteRecord,
  getRecordStats
};
