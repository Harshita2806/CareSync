const mongoose = require('mongoose');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const WellnessLog = require('../models/WellnessLog');
const Appointment = require('../models/Appointment');
const MedicalRecord = require('../models/MedicalRecord');
const NutritionLog = require('../models/NutritionLog');
const HealthGoal = require('../models/HealthGoal');

const ensureDemoAccounts = async () => {
  const existingFemale = await User.findOne({ email: 'patient@caresync.com' });
  if (!existingFemale) {
    const fUser = await User.create({
      name: 'Harshita Jain',
      email: 'patient@caresync.com',
      password: 'password123',
      role: 'patient',
      phone: '+91 98765 43210',
      dateOfBirth: new Date('2003-08-15'),
      gender: 'Female',
      bloodGroup: 'B+',
      height: 168,
      weight: 62,
      allergies: ['Penicillin', 'Peanuts'],
      chronicConditions: ['Mild Asthma'],
      emergencyContact: { name: 'Sunita Jain', phone: '+91 98765 11111', relation: 'Mother' }
    });
    await WellnessLog.create({
      userId: fUser._id,
      date: new Date(),
      weight: 62,
      sleepHours: 7.8,
      sleepQuality: 'Excellent',
      waterIntakeMl: 2500,
      steps: 8666,
      activeMinutes: 45,
      caloriesBurned: 420,
      mood: 'Energetic',
      bloodPressure: { systolic: 118, diastolic: 78 },
      heartRate: 74,
      notes: 'Productive day, hydrated well.'
    });
  }

  const existingMale = await User.findOne({ email: 'male@caresync.com' });
  if (!existingMale) {
    const mUser = await User.create({
      name: 'Aarav Mehta',
      email: 'male@caresync.com',
      password: 'password123',
      role: 'patient',
      phone: '+91 98100 54321',
      dateOfBirth: new Date('2001-05-12'),
      gender: 'Male',
      bloodGroup: 'O+',
      height: 178,
      weight: 74
    });
    await WellnessLog.create({
      userId: mUser._id,
      date: new Date(),
      weight: 74,
      sleepHours: 7.6,
      sleepQuality: 'Excellent',
      waterIntakeMl: 2750,
      steps: 9466,
      activeMinutes: 50,
      caloriesBurned: 480,
      mood: 'Energetic',
      bloodPressure: { systolic: 120, diastolic: 80 },
      heartRate: 68,
      notes: 'Strength training & cardio.'
    });
  }
};

const seedData = async () => {
  try {
    if (!global.isUsingRealMongo) {
      console.log('[Seed Service] Memory DataStore active. Real MongoDB seeding skipped.');
      return;
    }

    const userCount = await User.countDocuments();
    if (userCount > 0) {
      await ensureDemoAccounts();
      console.log('[Seed Service] Database already contains records. Verified demo accounts.');
      return;
    }

    console.log('[Seed Service] Seeding initial mock data for CareSync prototype...');

    // 1. Create Users
    const patientUser = await User.create({
      name: 'Harshita Jain',
      email: 'patient@caresync.com',
      password: 'password123',
      role: 'patient',
      phone: '+91 98765 43210',
      dateOfBirth: new Date('2003-08-15'),
      gender: 'Female',
      bloodGroup: 'B+',
      height: 168,
      weight: 62,
      allergies: ['Penicillin', 'Peanuts'],
      chronicConditions: ['Mild Asthma'],
      emergencyContact: {
        name: 'Sunita Jain',
        phone: '+91 98765 11111',
        relation: 'Mother'
      }
    });

    const doctorUser = await User.create({
      name: 'Dr. Sarah Jenkins',
      email: 'doctor@caresync.com',
      password: 'password123',
      role: 'doctor',
      phone: '+91 98111 22334',
      dateOfBirth: new Date('1985-04-20'),
      gender: 'Female',
      bloodGroup: 'O+',
      height: 172,
      weight: 65
    });

    const maleUser = await User.create({
      name: 'Aarav Mehta',
      email: 'male@caresync.com',
      password: 'password123',
      role: 'patient',
      phone: '+91 98100 54321',
      dateOfBirth: new Date('2001-05-12'),
      gender: 'Male',
      bloodGroup: 'O+',
      height: 178,
      weight: 74
    });

    const adminUser = await User.create({
      name: 'CareSync Administrator',
      email: 'admin@caresync.com',
      password: 'password123',
      role: 'admin',
      phone: '+91 99999 00000',
      gender: 'Other'
    });

    // 2. Create Doctors
    const doctors = await Doctor.insertMany([
      {
        userId: doctorUser._id,
        name: 'Dr. Sarah Jenkins',
        specialty: 'Cardiology',
        qualifications: 'MD, DM (Cardiology), FACC',
        experienceYears: 12,
        hospital: 'CareSync Heart & Vascular Institute',
        consultationFee: 800,
        rating: 4.9,
        reviewsCount: 128,
        about: 'Senior interventional cardiologist with over a decade of clinical experience in preventive heart care, arrhythmia management, and lipidology.',
        availableDays: ['Monday', 'Wednesday', 'Friday'],
        timeSlots: ['09:00 AM', '10:00 AM', '11:30 AM', '02:00 PM', '04:00 PM'],
        contactEmail: 'sarah.jenkins@caresync.com',
        phone: '+91 98111 22334',
        isActive: true
      },
      {
        name: 'Dr. Rajesh Sharma',
        specialty: 'General Medicine',
        qualifications: 'MBBS, MD (Internal Medicine)',
        experienceYears: 15,
        hospital: 'CareSync Central Care Hospital',
        consultationFee: 500,
        rating: 4.8,
        reviewsCount: 210,
        about: 'Consultant physician specializing in chronic disease prevention, adult immunization, hypertension, and metabolic health.',
        availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        timeSlots: ['09:00 AM', '10:00 AM', '11:00 AM', '03:00 PM', '05:00 PM'],
        contactEmail: 'rajesh.sharma@caresync.com',
        phone: '+91 98222 33445',
        isActive: true
      },
      {
        name: 'Dr. Anita Verma',
        specialty: 'Dermatology',
        qualifications: 'MBBS, DVD, MD (Dermatology)',
        experienceYears: 8,
        hospital: 'Skin & Wellness Aesthetics Pavilion',
        consultationFee: 650,
        rating: 4.7,
        reviewsCount: 94,
        about: 'Board-certified dermatologist focusing on clinical dermatology, allergy testing, acne therapeutics, and autoimmune skin disorders.',
        availableDays: ['Tuesday', 'Thursday', 'Saturday'],
        timeSlots: ['10:00 AM', '11:00 AM', '02:30 PM', '04:30 PM'],
        contactEmail: 'anita.verma@caresync.com',
        phone: '+91 98333 44556',
        isActive: true
      },
      {
        name: 'Dr. Vikram Rao',
        specialty: 'Orthopedics',
        qualifications: 'MS (Orthopedics), MCh (Ortho)',
        experienceYears: 14,
        hospital: 'CareSync Joint & Spine Pavilion',
        consultationFee: 750,
        rating: 4.9,
        reviewsCount: 165,
        about: 'Specialist in joint conservation, sports rehabilitation, arthroscopy, and spine mobility therapy.',
        availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Friday'],
        timeSlots: ['09:30 AM', '11:00 AM', '02:00 PM', '03:30 PM'],
        contactEmail: 'vikram.rao@caresync.com',
        phone: '+91 98444 55667',
        isActive: true
      },
      {
        name: 'Dr. Marcus Vance',
        specialty: 'Neurology',
        qualifications: 'MD, DM (Neurology), FAAN',
        experienceYears: 16,
        hospital: 'CareSync Neuroscience Institute',
        consultationFee: 900,
        rating: 4.95,
        reviewsCount: 142,
        about: 'Expert neurophysiologist focusing on headache medicine, peripheral neuropathy, cognitive rehabilitation, and EEG analysis.',
        availableDays: ['Monday', 'Tuesday', 'Thursday', 'Friday'],
        timeSlots: ['10:00 AM', '11:30 AM', '02:00 PM', '04:00 PM'],
        contactEmail: 'marcus.vance@caresync.com',
        phone: '+91 98555 66778',
        isActive: true
      },
      {
        name: 'Dr. Elena Rostova',
        specialty: 'Pulmonology',
        qualifications: 'MD (Chest Medicine), FCCP',
        experienceYears: 11,
        hospital: 'CareSync Respiratory Care Center',
        consultationFee: 700,
        rating: 4.88,
        reviewsCount: 118,
        about: 'Consultant pulmonologist with clinical focus in asthma management, sleep apnea, pulmonary function testing, and respiratory rehabilitation.',
        availableDays: ['Tuesday', 'Wednesday', 'Thursday', 'Saturday'],
        timeSlots: ['09:00 AM', '10:30 AM', '01:30 PM', '03:30 PM'],
        contactEmail: 'elena.rostova@caresync.com',
        phone: '+91 98666 77889',
        isActive: true
      }
    ]);

    // 3. Create 7 Days of Wellness Logs for Harshita
    const now = new Date();
    const wellnessEntries = [];
    const moods = ['Energetic', 'Happy', 'Calm', 'Happy', 'Calm', 'Tired', 'Energetic'];
    const sleeps = [7.5, 8.0, 7.0, 8.2, 6.5, 7.8, 8.0];
    const waters = [2500, 2750, 2250, 3000, 2000, 2500, 2800];
    const stepsList = [8420, 10240, 6800, 9500, 5200, 11400, 9100];
    const caloriesList = [420, 510, 340, 480, 290, 560, 460];
    const weights = [62.4, 62.2, 62.1, 62.0, 62.0, 61.9, 61.8];

    for (let i = 6; i >= 0; i--) {
      const entryDate = new Date();
      entryDate.setDate(now.getDate() - i);
      entryDate.setHours(20, 30, 0, 0);

      wellnessEntries.push({
        userId: patientUser._id,
        date: entryDate,
        weight: weights[6 - i],
        sleepHours: sleeps[6 - i],
        sleepQuality: sleeps[6 - i] >= 7.5 ? 'Excellent' : 'Good',
        waterIntakeMl: waters[6 - i],
        steps: stepsList[6 - i],
        activeMinutes: Math.round(stepsList[6 - i] / 200),
        caloriesBurned: caloriesList[6 - i],
        mood: moods[6 - i],
        bloodPressure: { systolic: 118, diastolic: 78 },
        heartRate: 72 + Math.floor(Math.random() * 6),
        notes: i === 0 ? 'Felt energetic throughout the morning and finished daily 10k walk.' : 'Productive day, hydrated well.'
      });
    }
    await WellnessLog.insertMany(wellnessEntries);

    // 4. Create Medical Records
    await MedicalRecord.insertMany([
      {
        userId: patientUser._id,
        title: 'Complete Metabolic Panel & Lipid Profile',
        category: 'Lab Report',
        doctorName: 'Dr. Sarah Jenkins',
        issueDate: new Date('2026-11-12'),
        fileName: 'sample_blood_report.txt',
        fileUrl: '/uploads/sample_blood_report.txt',
        fileSize: 1024 * 45,
        mimeType: 'text/plain',
        notes: 'Fasting lipid biomarkers and glucose all within target ranges.',
        tags: ['Cholesterol', 'Glucose', 'Blood Test']
      },
      {
        userId: patientUser._id,
        title: 'Preventive Nutrition & Vitamin Prescription',
        category: 'Prescription',
        doctorName: 'Dr. Rajesh Sharma',
        issueDate: new Date('2026-11-05'),
        fileName: 'sample_prescription.txt',
        fileUrl: '/uploads/sample_prescription.txt',
        fileSize: 1024 * 32,
        mimeType: 'text/plain',
        notes: 'Vitamin D3 maintenance and omega-3 fatty acids for joint support.',
        tags: ['Vitamins', 'Supplements']
      },
      {
        userId: patientUser._id,
        title: 'Annual Seasonal Influenza Vaccination Certificate',
        category: 'Vaccination',
        doctorName: 'Dr. Anita Verma',
        issueDate: new Date('2026-10-18'),
        fileName: 'sample_blood_report.txt',
        fileUrl: '/uploads/sample_blood_report.txt',
        fileSize: 1024 * 28,
        mimeType: 'text/plain',
        notes: 'Administered 2026-2027 quadrivalent influenza dose without adverse reaction.',
        tags: ['Flu Vaccine', 'Immunization']
      }
    ]);

    // 5. Create Sample Appointments
    const tomorrow = new Date();
    tomorrow.setDate(now.getDate() + 2);

    const pastWeek = new Date();
    pastWeek.setDate(now.getDate() - 10);

    await Appointment.insertMany([
      {
        patientId: patientUser._id,
        doctorId: doctors[0]._id, // Dr. Sarah Jenkins
        appointmentDate: tomorrow,
        timeSlot: '10:00 AM',
        reason: 'Routine cardiovascular wellness evaluation and ECG review',
        status: 'confirmed',
        notes: 'Please bring recent fasting lab report.'
      },
      {
        patientId: patientUser._id,
        doctorId: doctors[1]._id, // Dr. Rajesh Sharma
        appointmentDate: pastWeek,
        timeSlot: '03:00 PM',
        reason: 'General annual health check-up',
        status: 'completed',
        notes: 'Vitals stable. Recommended continuing daily hydration and omega supplements.',
        prescription: 'Vitamin D3 60k weekly'
      }
    ]);

    // 6. Create Today's Nutrition Meals
    const today = new Date();
    await NutritionLog.insertMany([
      {
        userId: patientUser._id,
        date: today,
        mealType: 'Breakfast',
        foodName: 'Rolled Oats with Almond Milk, Chia Seeds & Blueberries',
        calories: 380,
        protein: 14,
        carbs: 58,
        fat: 11,
        servingSize: '1 medium bowl (350g)'
      },
      {
        userId: patientUser._id,
        date: today,
        mealType: 'Lunch',
        foodName: 'Quinoa Bowl with Steamed Broccoli, Tofu & Avocado',
        calories: 540,
        protein: 24,
        carbs: 62,
        fat: 20,
        servingSize: '1 large bowl (420g)'
      },
      {
        userId: patientUser._id,
        date: today,
        mealType: 'Snacks',
        foodName: 'Greek Yogurt with Walnuts & Green Tea',
        calories: 210,
        protein: 16,
        carbs: 12,
        fat: 9,
        servingSize: '1 cup (180g)'
      }
    ]);

    // 7. Create Health Goals
    const goalDeadline = new Date();
    goalDeadline.setDate(now.getDate() + 30);

    await HealthGoal.insertMany([
      {
        userId: patientUser._id,
        title: 'Daily Hydration Champion',
        category: 'water',
        targetValue: 3.0,
        currentValue: 2.5,
        unit: 'liters',
        deadline: goalDeadline,
        status: 'in_progress',
        reminderEnabled: true,
        reminderTime: '10:00 AM'
      },
      {
        userId: patientUser._id,
        title: 'Daily Active Step Target',
        category: 'steps',
        targetValue: 10000,
        currentValue: 8420,
        unit: 'steps',
        deadline: goalDeadline,
        status: 'in_progress',
        reminderEnabled: true,
        reminderTime: '06:00 PM'
      },
      {
        userId: patientUser._id,
        title: 'Consistent Restful Sleep',
        category: 'sleep',
        targetValue: 8.0,
        currentValue: 7.5,
        unit: 'hours',
        deadline: goalDeadline,
        status: 'in_progress',
        reminderEnabled: true,
        reminderTime: '10:30 PM'
      },
      {
        userId: patientUser._id,
        title: 'Weight Optimization (Maintain 61kg)',
        category: 'weight',
        targetValue: 61.0,
        currentValue: 61.8,
        unit: 'kg',
        deadline: goalDeadline,
        status: 'in_progress',
        reminderEnabled: false
      }
    ]);

    console.log('[Seed Service] Mock data successfully generated!');
  } catch (err) {
    console.error('[Seed Service Error] Could not seed mock data:', err.message);
  }
};

module.exports = { seedData };
