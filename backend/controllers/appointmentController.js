const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const { store, generateId } = require('../config/memoryStore');
const { healthEvents } = require('../services/eventService');

const getDoctors = async (req, res, next) => {
  try {
    const { specialty, search, includeInactive } = req.query;

    if (global.isUsingRealMongo) {
      let query = includeInactive === 'true' ? {} : { isActive: true };
      if (specialty && specialty !== 'All') query.specialty = specialty;
      if (search) query.name = { $regex: search, $options: 'i' };

      const doctors = await Doctor.find(query).sort({ rating: -1 });
      return res.status(200).json({ success: true, count: doctors.length, doctors });
    } else {
      let docs = includeInactive === 'true' ? [...store.doctors] : store.doctors.filter((d) => d.isActive);
      if (specialty && specialty !== 'All') {
        docs = docs.filter((d) => d.specialty.toLowerCase() === specialty.toLowerCase());
      }
      if (search) {
        docs = docs.filter((d) => d.name.toLowerCase().includes(search.toLowerCase()));
      }
      docs.sort((a, b) => b.rating - a.rating);
      return res.status(200).json({ success: true, count: docs.length, doctors: docs });
    }
  } catch (err) {
    next(err);
  }
};

const getDoctorById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (global.isUsingRealMongo) {
      const doctor = await Doctor.findById(id);
      if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
      return res.status(200).json({ success: true, doctor });
    } else {
      const doctor = store.doctors.find((d) => d._id.toString() === id.toString());
      if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
      return res.status(200).json({ success: true, doctor });
    }
  } catch (err) {
    next(err);
  }
};

const checkSlotAvailability = async (req, res, next) => {
  try {
    const { doctorId, date } = req.query;

    if (!doctorId || !date) {
      return res.status(400).json({
        success: false,
        message: 'Doctor ID and Date are required parameters.'
      });
    }

    if (global.isUsingRealMongo) {
      const doctor = await Doctor.findById(doctorId);
      if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

      const queryDate = new Date(date);
      const startOfDay = new Date(new Date(queryDate).setHours(0, 0, 0, 0));
      const endOfDay = new Date(new Date(queryDate).setHours(23, 59, 59, 999));

      const bookedAppointments = await Appointment.find({
        doctorId,
        appointmentDate: { $gte: startOfDay, $lte: endOfDay },
        status: { $in: ['confirmed', 'pending'] }
      }).select('timeSlot');

      const bookedSlots = bookedAppointments.map((a) => a.timeSlot);
      const slots = doctor.timeSlots.map((slot) => ({
        slot,
        isAvailable: !bookedSlots.includes(slot)
      }));

      return res.status(200).json({
        success: true,
        doctorName: doctor.name,
        date,
        slots
      });
    } else {
      const doctor = store.doctors.find((d) => d._id.toString() === doctorId.toString());
      if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

      const dateStr = new Date(date).toISOString().split('T')[0];
      const booked = store.appointments
        .filter((a) => {
          const docMatch = (a.doctorId?._id || a.doctorId).toString() === doctorId.toString();
          const dateMatch = new Date(a.appointmentDate).toISOString().split('T')[0] === dateStr;
          const statusMatch = ['confirmed', 'pending'].includes(a.status);
          return docMatch && dateMatch && statusMatch;
        })
        .map((a) => a.timeSlot);

      const slots = doctor.timeSlots.map((slot) => ({
        slot,
        isAvailable: !booked.includes(slot)
      }));

      return res.status(200).json({
        success: true,
        doctorName: doctor.name,
        date,
        slots
      });
    }
  } catch (err) {
    next(err);
  }
};

const bookAppointment = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const { doctorId, appointmentDate, timeSlot, reason } = req.body;

    if (!doctorId || !appointmentDate || !timeSlot || !reason) {
      return res.status(400).json({
        success: false,
        message: 'Doctor, date, time slot, and consultation reason are required.'
      });
    }

    if (global.isUsingRealMongo) {
      const doctor = await Doctor.findById(doctorId);
      if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

      const appDate = new Date(appointmentDate);
      const startOfDay = new Date(new Date(appDate).setHours(0, 0, 0, 0));
      const endOfDay = new Date(new Date(appDate).setHours(23, 59, 59, 999));

      const existingBooking = await Appointment.findOne({
        doctorId,
        appointmentDate: { $gte: startOfDay, $lte: endOfDay },
        timeSlot,
        status: { $in: ['confirmed', 'pending'] }
      });

      if (existingBooking) {
        return res.status(409).json({
          success: false,
          message: `The selected time slot (${timeSlot}) is already booked with ${doctor.name}.`
        });
      }

      const newAppointment = await Appointment.create({
        patientId: userId,
        doctorId,
        appointmentDate: appDate,
        timeSlot,
        reason,
        status: 'confirmed'
      });

      const populated = await Appointment.findById(newAppointment._id)
        .populate('doctorId', 'name specialty hospital consultationFee phone')
        .populate('patientId', 'name email phone bloodGroup age');

      healthEvents.emit('APPOINTMENT_BOOKED', {
        appointmentId: newAppointment._id,
        userId,
        doctorId,
        doctorName: doctor.name,
        date: appointmentDate,
        timeSlot
      });

      return res.status(201).json({
        success: true,
        message: 'Appointment booked successfully',
        appointment: populated
      });
    } else {
      const doctor = store.doctors.find((d) => d._id.toString() === doctorId.toString());
      if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

      const dateStr = new Date(appointmentDate).toISOString().split('T')[0];
      const conflict = store.appointments.find((a) => {
        const docMatch = (a.doctorId?._id || a.doctorId).toString() === doctorId.toString();
        const dateMatch = new Date(a.appointmentDate).toISOString().split('T')[0] === dateStr;
        const slotMatch = a.timeSlot === timeSlot;
        const statusMatch = ['confirmed', 'pending'].includes(a.status);
        return docMatch && dateMatch && slotMatch && statusMatch;
      });

      if (conflict) {
        return res.status(409).json({
          success: false,
          message: `The selected time slot (${timeSlot}) is already booked with ${doctor.name}.`
        });
      }

      const patient = store.users.find((u) => u._id.toString() === userId.toString()) || req.user;

      const newApp = {
        _id: generateId(),
        patientId: patient,
        doctorId: doctor,
        appointmentDate: new Date(appointmentDate).toISOString(),
        timeSlot,
        reason,
        status: 'confirmed',
        createdAt: new Date().toISOString()
      };

      store.appointments.push(newApp);

      healthEvents.emit('APPOINTMENT_BOOKED', {
        appointmentId: newApp._id,
        userId,
        doctorId,
        doctorName: doctor.name,
        date: appointmentDate,
        timeSlot
      });

      return res.status(201).json({
        success: true,
        message: 'Appointment booked successfully',
        appointment: newApp
      });
    }
  } catch (err) {
    next(err);
  }
};

const getUserAppointments = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;

    if (global.isUsingRealMongo) {
      let query = {};
      if (req.user.role === 'doctor') {
        const doctorProfile = await Doctor.findOne({ userId });
        query.doctorId = doctorProfile ? doctorProfile._id : userId;
      } else {
        query.patientId = userId;
      }

      const appointments = await Appointment.find(query)
        .populate('doctorId', 'name specialty hospital consultationFee phone avatar')
        .populate('patientId', 'name email phone bloodGroup age gender height weight')
        .sort({ appointmentDate: 1 });

      return res.status(200).json({
        success: true,
        count: appointments.length,
        appointments
      });
    } else {
      let apps = [];
      if (req.user.role === 'doctor') {
        apps = store.appointments.filter((a) => {
          const docId = (a.doctorId?._id || a.doctorId).toString();
          const docObj = store.doctors.find((d) => d._id.toString() === docId);
          return (docObj?.userId || docId).toString() === userId.toString();
        });
      } else {
        apps = store.appointments.filter(
          (a) => (a.patientId?._id || a.patientId).toString() === userId.toString()
        );
      }

      apps.sort((a, b) => new Date(a.appointmentDate) - new Date(b.appointmentDate));

      return res.status(200).json({
        success: true,
        count: apps.length,
        appointments: apps
      });
    }
  } catch (err) {
    next(err);
  }
};

const cancelAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (global.isUsingRealMongo) {
      const app = await Appointment.findById(id);
      if (!app) return res.status(404).json({ success: false, message: 'Appointment not found' });
      app.status = 'cancelled';
      await app.save();
      return res.status(200).json({ success: true, message: 'Appointment cancelled', appointment: app });
    } else {
      const app = store.appointments.find((a) => a._id.toString() === id.toString());
      if (!app) return res.status(404).json({ success: false, message: 'Appointment not found' });
      app.status = 'cancelled';
      return res.status(200).json({ success: true, message: 'Appointment cancelled', appointment: app });
    }
  } catch (err) {
    next(err);
  }
};

const rescheduleAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { appointmentDate, timeSlot } = req.body;

    if (!appointmentDate || !timeSlot) {
      return res.status(400).json({ success: false, message: 'New date and time slot required' });
    }

    if (global.isUsingRealMongo) {
      const app = await Appointment.findById(id);
      if (!app) return res.status(404).json({ success: false, message: 'Appointment not found' });

      app.appointmentDate = new Date(appointmentDate);
      app.timeSlot = timeSlot;
      app.status = 'confirmed';
      await app.save();

      const populated = await Appointment.findById(app._id)
        .populate('doctorId', 'name specialty hospital')
        .populate('patientId', 'name email');

      return res.status(200).json({ success: true, message: 'Appointment rescheduled', appointment: populated });
    } else {
      const app = store.appointments.find((a) => a._id.toString() === id.toString());
      if (!app) return res.status(404).json({ success: false, message: 'Appointment not found' });

      app.appointmentDate = new Date(appointmentDate).toISOString();
      app.timeSlot = timeSlot;
      app.status = 'confirmed';

      return res.status(200).json({ success: true, message: 'Appointment rescheduled', appointment: app });
    }
  } catch (err) {
    next(err);
  }
};

const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, notes, prescription } = req.body;

    if (global.isUsingRealMongo) {
      const app = await Appointment.findById(id);
      if (!app) return res.status(404).json({ success: false, message: 'Appointment not found' });
      if (status) app.status = status;
      if (notes !== undefined) app.notes = notes;
      if (prescription !== undefined) app.prescription = prescription;
      await app.save();
      return res.status(200).json({ success: true, message: 'Appointment clinical details updated', appointment: app });
    } else {
      const app = store.appointments.find((a) => a._id.toString() === id.toString());
      if (!app) return res.status(404).json({ success: false, message: 'Appointment not found' });
      if (status) app.status = status;
      if (notes !== undefined) app.notes = notes;
      if (prescription !== undefined) app.prescription = prescription;
      return res.status(200).json({ success: true, message: 'Appointment clinical details updated', appointment: app });
    }
  } catch (err) {
    next(err);
  }
};

// Admin: Add new doctor & daily slots
const createDoctor = async (req, res, next) => {
  try {
    const {
      name,
      specialty,
      qualifications,
      experienceYears,
      hospital,
      consultationFee,
      about,
      timeSlots,
      availableDays
    } = req.body;

    if (!name || !specialty) {
      return res.status(400).json({ success: false, message: 'Doctor name and specialty are required.' });
    }

    const slotsArray =
      Array.isArray(timeSlots) && timeSlots.length > 0
        ? timeSlots
        : ['09:00 AM', '10:30 AM', '02:00 PM', '04:00 PM'];

    if (global.isUsingRealMongo) {
      const doctor = await Doctor.create({
        name,
        specialty,
        qualifications: qualifications || 'MBBS, MD',
        experienceYears: Number(experienceYears) || 5,
        hospital: hospital || 'CareSync Medical Pavilion',
        consultationFee: Number(consultationFee) || 600,
        about: about || `Experienced ${specialty} specialist available for daily consultations.`,
        timeSlots: slotsArray,
        availableDays: availableDays || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        isActive: true
      });
      return res.status(201).json({ success: true, message: 'Doctor added to directory', doctor });
    } else {
      const newDoc = {
        _id: generateId(),
        name,
        specialty,
        qualifications: qualifications || 'MBBS, MD',
        experienceYears: Number(experienceYears) || 5,
        hospital: hospital || 'CareSync Medical Pavilion',
        consultationFee: Number(consultationFee) || 600,
        rating: 4.9,
        reviewsCount: 1,
        about: about || `Experienced ${specialty} specialist available for daily consultations.`,
        timeSlots: slotsArray,
        availableDays: availableDays || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        isActive: true
      };
      newDoc.id = newDoc._id;
      store.doctors.unshift(newDoc);
      return res.status(201).json({ success: true, message: 'Doctor added to directory', doctor: newDoc });
    }
  } catch (err) {
    next(err);
  }
};

// Admin: Update doctor's daily available slots or active status
const updateDoctorSlots = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { timeSlots, isActive, consultationFee } = req.body;

    if (global.isUsingRealMongo) {
      const doctor = await Doctor.findById(id);
      if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
      if (Array.isArray(timeSlots)) doctor.timeSlots = timeSlots;
      if (isActive !== undefined) doctor.isActive = isActive;
      if (consultationFee !== undefined) doctor.consultationFee = Number(consultationFee);
      await doctor.save();
      return res.status(200).json({ success: true, message: 'Doctor schedule updated', doctor });
    } else {
      const doctor = store.doctors.find((d) => d._id.toString() === id.toString());
      if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
      if (Array.isArray(timeSlots)) doctor.timeSlots = timeSlots;
      if (isActive !== undefined) doctor.isActive = isActive;
      if (consultationFee !== undefined) doctor.consultationFee = Number(consultationFee);
      return res.status(200).json({ success: true, message: 'Doctor schedule updated', doctor });
    }
  } catch (err) {
    next(err);
  }
};

// Admin: Remove doctor
const deleteDoctor = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (global.isUsingRealMongo) {
      await Doctor.findByIdAndDelete(id);
      return res.status(200).json({ success: true, message: 'Doctor removed from directory' });
    } else {
      const idx = store.doctors.findIndex((d) => d._id.toString() === id.toString());
      if (idx !== -1) store.doctors.splice(idx, 1);
      return res.status(200).json({ success: true, message: 'Doctor removed from directory' });
    }
  } catch (err) {
    next(err);
  }
};

module.exports = {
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
};
