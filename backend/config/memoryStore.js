/**
 * Memory Data Store for offline development & academic demonstration
 * Synchronously initializes rich demo data on load so it is immediately available.
 */

const crypto = require('crypto');

const generateId = () => crypto.randomBytes(12).toString('hex');

// Precomputed bcrypt hash for 'password123' (10 rounds):
// $2a$10$vI8aWBnW3fID.ZQ4/zo1G.q1lRps.9cGLcZEiGPEWi9GQOtNVDCe.
const DEMO_PASSWORD_HASH = '$2a$10$97UI/ortrP8wQ3OpiKTsze21Ud9ggIFnqoMdX8WjwwjHnP8g9ETtC';

const PATIENT_ID = '672000000000000000000001';
const MALE_PATIENT_ID = '672000000000000000000004';
const DOCTOR_USER_ID = '672000000000000000000002';
const ADMIN_ID = '672000000000000000000003';

const patientUser = {
  _id: PATIENT_ID,
  id: PATIENT_ID,
  name: 'Harshita Jain',
  email: 'patient@caresync.com',
  password: DEMO_PASSWORD_HASH,
  role: 'patient',
  phone: '+91 98765 43210',
  dateOfBirth: '2003-08-15',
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
  },
  bmi: 22.0,
  bmiCategory: 'Normal weight',
  age: 23,
  createdAt: new Date().toISOString()
};

const doctorUser = {
  _id: DOCTOR_USER_ID,
  id: DOCTOR_USER_ID,
  name: 'Dr. Sarah Jenkins',
  email: 'doctor@caresync.com',
  password: DEMO_PASSWORD_HASH,
  role: 'doctor',
  phone: '+91 98111 22334',
  dateOfBirth: '1985-04-20',
  gender: 'Female',
  bloodGroup: 'O+',
  height: 172,
  weight: 65,
  bmi: 22.0,
  bmiCategory: 'Normal weight',
  age: 41,
  createdAt: new Date().toISOString()
};

const malePatientUser = {
  _id: MALE_PATIENT_ID,
  id: MALE_PATIENT_ID,
  name: 'Aarav Mehta',
  email: 'male@caresync.com',
  password: DEMO_PASSWORD_HASH,
  role: 'patient',
  phone: '+91 98100 54321',
  dateOfBirth: '2001-05-12',
  gender: 'Male',
  bloodGroup: 'O+',
  height: 178,
  weight: 74,
  allergies: ['Dust'],
  chronicConditions: [],
  emergencyContact: {
    name: 'Vikram Mehta',
    phone: '+91 98100 11223',
    relation: 'Father'
  },
  bmi: 23.4,
  bmiCategory: 'Normal weight',
  age: 25,
  createdAt: new Date().toISOString()
};

const adminUser = {
  _id: ADMIN_ID,
  id: ADMIN_ID,
  name: 'CareSync Administrator',
  email: 'admin@caresync.com',
  password: DEMO_PASSWORD_HASH,
  role: 'admin',
  phone: '+91 99999 00000',
  gender: 'Other',
  createdAt: new Date().toISOString()
};

const doctorsList = [
  {
    _id: '672000000000000000000011',
    id: '672000000000000000000011',
    userId: DOCTOR_USER_ID,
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
    _id: '672000000000000000000012',
    id: '672000000000000000000012',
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
    _id: '672000000000000000000013',
    id: '672000000000000000000013',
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
    _id: '672000000000000000000014',
    id: '672000000000000000000014',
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
    _id: '672000000000000000000015',
    id: '672000000000000000000015',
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
    _id: '672000000000000000000016',
    id: '672000000000000000000016',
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
];

const now = new Date();
const wellnessLogs = [];
const moods = ['Energetic', 'Happy', 'Calm', 'Happy', 'Calm', 'Tired', 'Energetic'];
const sleeps = [7.5, 8.0, 7.0, 8.2, 6.5, 7.8, 8.0];
const waters = [2500, 2750, 2250, 3000, 2000, 2500, 2800];
const stepsList = [8420, 10240, 6800, 9500, 5200, 11400, 9100];
const caloriesList = [420, 510, 340, 480, 290, 560, 460];
const weights = [62.4, 62.2, 62.1, 62.0, 62.0, 61.9, 61.8];

for (let i = 6; i >= 0; i--) {
  const d = new Date();
  d.setDate(now.getDate() - i);
  wellnessLogs.push({
    _id: generateId(),
    userId: PATIENT_ID,
    date: d.toISOString(),
    weight: weights[6 - i],
    sleepHours: sleeps[6 - i],
    sleepQuality: sleeps[6 - i] >= 7.5 ? 'Excellent' : 'Good',
    waterIntakeMl: waters[6 - i],
    waterGlasses: Math.round(waters[6 - i] / 250),
    steps: stepsList[6 - i],
    activeMinutes: Math.round(stepsList[6 - i] / 200),
    caloriesBurned: caloriesList[6 - i],
    mood: moods[6 - i],
    bloodPressure: { systolic: 118, diastolic: 78 },
    heartRate: 74,
    notes: i === 0 ? 'Felt energetic and completed morning 10k walk.' : 'Good hydration and balanced nutrition.'
  });
  wellnessLogs.push({
    _id: generateId(),
    userId: MALE_PATIENT_ID,
    date: d.toISOString(),
    weight: 74.5 - (6 - i) * 0.1,
    sleepHours: sleeps[6 - i],
    sleepQuality: sleeps[6 - i] >= 7.5 ? 'Excellent' : 'Good',
    waterIntakeMl: waters[6 - i] + 250,
    waterGlasses: Math.round((waters[6 - i] + 250) / 250),
    steps: stepsList[6 - i] + 800,
    activeMinutes: 48,
    caloriesBurned: caloriesList[6 - i] + 90,
    mood: moods[6 - i],
    bloodPressure: { systolic: 120, diastolic: 79 },
    heartRate: 68,
    notes: i === 0 ? 'Strength training + 5km morning run completed.' : 'Consistent cardio & hydration.'
  });
}

const medicalRecords = [
  {
    _id: generateId(),
    userId: PATIENT_ID,
    title: 'Complete Metabolic Panel & Lipid Profile',
    category: 'Lab Report',
    doctorName: 'Dr. Sarah Jenkins',
    issueDate: '2026-11-12',
    fileName: 'sample_blood_report.txt',
    fileUrl: '/uploads/sample_blood_report.txt',
    fileSize: 1024 * 45,
    formattedSize: '45 KB',
    mimeType: 'text/plain',
    notes: 'Fasting lipid biomarkers and glucose within target ranges.',
    tags: ['Cholesterol', 'Glucose', 'Blood Test']
  },
  {
    _id: generateId(),
    userId: PATIENT_ID,
    title: 'Preventive Nutrition & Vitamin Prescription',
    category: 'Prescription',
    doctorName: 'Dr. Rajesh Sharma',
    issueDate: '2026-11-05',
    fileName: 'sample_prescription.txt',
    fileUrl: '/uploads/sample_prescription.txt',
    fileSize: 1024 * 32,
    formattedSize: '32 KB',
    mimeType: 'text/plain',
    notes: 'Vitamin D3 maintenance and omega-3 fatty acids for joint support.',
    tags: ['Vitamins', 'Supplements']
  }
];

const tomorrow = new Date();
tomorrow.setDate(now.getDate() + 2);
const pastDate = new Date();
pastDate.setDate(now.getDate() - 8);

const appointments = [
  {
    _id: generateId(),
    patientId: patientUser,
    doctorId: doctorsList[0],
    appointmentDate: tomorrow.toISOString(),
    timeSlot: '10:00 AM',
    reason: 'Routine cardiovascular wellness evaluation and ECG review',
    status: 'confirmed',
    notes: 'Please bring recent fasting lab report.'
  },
  {
    _id: generateId(),
    patientId: patientUser,
    doctorId: doctorsList[1],
    appointmentDate: pastDate.toISOString(),
    timeSlot: '03:00 PM',
    reason: 'General annual health check-up',
    status: 'completed',
    notes: 'Vitals stable. Recommended continuing daily hydration and omega supplements.',
    prescription: 'Vitamin D3 60k weekly'
  }
];

const todayStr = new Date().toISOString();
const nutritionLogs = [
  {
    _id: generateId(),
    userId: PATIENT_ID,
    date: todayStr,
    mealType: 'Breakfast',
    foodName: 'Rolled Oats with Almond Milk, Chia Seeds & Blueberries',
    calories: 380,
    protein: 14,
    carbs: 58,
    fat: 11,
    servingSize: '1 medium bowl (350g)'
  },
  {
    _id: generateId(),
    userId: PATIENT_ID,
    date: todayStr,
    mealType: 'Lunch',
    foodName: 'Quinoa Bowl with Steamed Broccoli, Tofu & Avocado',
    calories: 540,
    protein: 24,
    carbs: 62,
    fat: 20,
    servingSize: '1 large bowl (420g)'
  },
  {
    _id: generateId(),
    userId: PATIENT_ID,
    date: todayStr,
    mealType: 'Snacks',
    foodName: 'Greek Yogurt with Walnuts & Green Tea',
    calories: 210,
    protein: 16,
    carbs: 12,
    fat: 9,
    servingSize: '1 cup (180g)'
  }
];

const deadlineDate = new Date();
deadlineDate.setDate(now.getDate() + 30);

const healthGoals = [
  {
    _id: generateId(),
    userId: PATIENT_ID,
    title: 'Daily Hydration Champion',
    category: 'water',
    targetValue: 3.0,
    currentValue: 2.5,
    unit: 'liters',
    progressPercentage: 83,
    deadline: deadlineDate.toISOString(),
    status: 'in_progress',
    reminderEnabled: true,
    reminderTime: '10:00 AM'
  },
  {
    _id: generateId(),
    userId: PATIENT_ID,
    title: 'Daily Active Step Target',
    category: 'steps',
    targetValue: 10000,
    currentValue: 8420,
    unit: 'steps',
    progressPercentage: 84,
    deadline: deadlineDate.toISOString(),
    status: 'in_progress',
    reminderEnabled: true,
    reminderTime: '06:00 PM'
  },
  {
    _id: generateId(),
    userId: PATIENT_ID,
    title: 'Consistent Restful Sleep',
    category: 'sleep',
    targetValue: 8.0,
    currentValue: 7.5,
    unit: 'hours',
    progressPercentage: 94,
    deadline: deadlineDate.toISOString(),
    status: 'in_progress',
    reminderEnabled: true,
    reminderTime: '10:30 PM'
  },
  {
    _id: generateId(),
    userId: PATIENT_ID,
    title: 'Target Weight Optimization',
    category: 'weight',
    targetValue: 61.0,
    currentValue: 61.8,
    unit: 'kg',
    progressPercentage: 98,
    deadline: deadlineDate.toISOString(),
    status: 'in_progress',
    reminderEnabled: false
  }
];

const store = {
  users: [patientUser, malePatientUser, doctorUser, adminUser],
  doctors: doctorsList,
  appointments,
  wellnessLogs,
  medicalRecords,
  nutritionLogs,
  healthGoals,
  eventLogs: []
};

module.exports = {
  store,
  generateId,
  PATIENT_ID,
  MALE_PATIENT_ID,
  DOCTOR_USER_ID,
  ADMIN_ID
};
