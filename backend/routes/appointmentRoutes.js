const express = require('express');
const router = express.Router();
const {
  getDoctors,
  getDoctorById,
  checkSlotAvailability,
  bookAppointment,
  getUserAppointments,
  cancelAppointment,
  rescheduleAppointment,
  updateAppointmentStatus,
  createDoctor,
  updateDoctorSlots,
  deleteDoctor
} = require('../controllers/appointmentController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// Public doctor discovery
router.get('/doctors', getDoctors);
router.get('/doctors/:id', getDoctorById);

// Admin Doctor & Daily Slot Management
router.post('/doctors', protect, authorizeRoles('admin'), createDoctor);
router.patch('/doctors/:id/slots', protect, authorizeRoles('admin'), updateDoctorSlots);
router.delete('/doctors/:id', protect, authorizeRoles('admin'), deleteDoctor);

// Protected appointment actions
router.get('/check-slots', protect, checkSlotAvailability);
router.post('/book', protect, bookAppointment);
router.get('/my', protect, getUserAppointments);
router.patch('/:id/cancel', protect, cancelAppointment);
router.patch('/:id/reschedule', protect, rescheduleAppointment);
router.patch('/:id/status', protect, authorizeRoles('doctor', 'admin'), updateAppointmentStatus);

module.exports = router;
