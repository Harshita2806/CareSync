const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const morgan = require('morgan');

// Load environment variables (Syllabus Topic 7: Environment Variables)
dotenv.config();

const { connectDB } = require('./config/db');
const { seedData } = require('./services/seedService');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const upload = require('./middleware/uploadMiddleware');

// Route imports
const authRoutes = require('./routes/authRoutes');
const wellnessRoutes = require('./routes/wellnessRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const medicalRecordRoutes = require('./routes/medicalRecordRoutes');
const nutritionRoutes = require('./routes/nutritionRoutes');
const goalRoutes = require('./routes/goalRoutes');
const academicRoutes = require('./routes/academicRoutes');

// Initialize Express Application
const app = express();

// Connect Database & Run Seed Service once per process/cold-start
let dbInitPromise = null;
const ensureDatabaseInitialized = () => {
  if (!dbInitPromise) {
    dbInitPromise = connectDB().then(async (conn) => {
      if (conn && global.isUsingRealMongo) {
        await seedData();
      }
      return conn;
    });
  }
  return dbInitPromise;
};
ensureDatabaseInitialized();

// Middleware Stack (Syllabus Topic 4: Middleware)
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure DB connection is ready before API handlers run in serverless mode
app.use('/api', async (req, res, next) => {
  await ensureDatabaseInitialized();
  next();
});

// HTTP Request Logger (Syllabus Topic 3: Logging)
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Static Assets Hosting for uploaded files (Syllabus Topic 4: File Upload & Static Serving)
app.use('/uploads', express.static(upload.uploadDir));

// Health Check / Root Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    platform: 'CareSync Healthcare API',
    version: '1.0.0',
    timestamp: new Date()
  });
});

// API Routes Mounting
app.use('/api/auth', authRoutes);
app.use('/api/wellness', wellnessRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/records', medicalRecordRoutes);
app.use('/api/nutrition', nutritionRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/academic', academicRoutes);

// Error Handling Middlewares (Syllabus Topic 4: Error Handling Middleware)
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(` CareSync API Server running on port ${PORT}`);
    console.log(` Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(` Ready to serve requests at http://localhost:${PORT}`);
    console.log(`====================================================`);
  });
}

// Handle unhandled Promise rejections
process.on('unhandledRejection', (err) => {
  console.error(`[Unhandled Rejection Error]: ${err.message}`);
});

module.exports = app;
