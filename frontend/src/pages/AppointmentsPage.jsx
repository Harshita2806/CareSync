import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Calendar,
  Clock,
  User,
  Star,
  MapPin,
  CheckCircle,
  XCircle,
  AlertCircle,
  Search,
  Filter,
  Check,
  RotateCcw,
  Stethoscope,
  ChevronRight
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Modal } from '../components/common/Modal';
import { SkeletonLoader } from '../components/common/SkeletonLoader';

const SPECIALTIES = [
  'All',
  'Cardiology',
  'Neurology',
  'Pulmonology',
  'General Medicine',
  'Dermatology',
  'Orthopedics'
];

export const AppointmentsPage = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [searchParams] = useSearchParams();
  const initialSpecialty = searchParams.get('specialty') || 'All';

  const [doctors, setDoctors] = useState([]);
  const [myAppointments, setMyAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSpecialty, setSelectedSpecialty] = useState(initialSpecialty);
  const [searchDoc, setSearchDoc] = useState('');

  // Active view: 'doctors' or 'my-appointments'
  const [activeTab, setActiveTab] = useState('doctors');

  // Booking Modal State
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [bookingDate, setBookingDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [reason, setReason] = useState('');
  const [checkingSlots, setCheckingSlots] = useState(false);
  const [bookingInProgress, setBookingInProgress] = useState(false);

  // Reschedule Modal
  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false);
  const [appointmentToReschedule, setAppointmentToReschedule] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newSlot, setNewSlot] = useState('');

  const fetchDoctorsAndAppointments = async () => {
    try {
      const [docRes, appRes] = await Promise.all([
        api.getDoctors(selectedSpecialty, searchDoc),
        user ? api.getMyAppointments() : Promise.resolve({ success: true, appointments: [] })
      ]);

      if (docRes.success) setDoctors(docRes.doctors || []);
      if (appRes.success) setMyAppointments(appRes.appointments || []);
    } catch (err) {
      console.error('Error fetching appointments info:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctorsAndAppointments();
  }, [selectedSpecialty, searchDoc, user]);

  // Check slots when bookingDate or selectedDoctor changes
  useEffect(() => {
    const checkSlots = async () => {
      if (!selectedDoctor || !bookingDate) return;
      setCheckingSlots(true);
      try {
        const res = await api.checkSlots(selectedDoctor._id, bookingDate);
        if (res.success) {
          setAvailableSlots(res.slots || []);
          // Automatically pick first available slot
          const firstAvail = res.slots.find((s) => s.isAvailable);
          setSelectedSlot(firstAvail ? firstAvail.slot : '');
        }
      } catch (err) {
        console.error('Error checking slots:', err);
      } finally {
        setCheckingSlots(false);
      }
    };

    if (bookingModalOpen) {
      checkSlots();
    }
  }, [selectedDoctor, bookingDate, bookingModalOpen]);

  const handleOpenBooking = (doctor) => {
    setSelectedDoctor(doctor);
    setBookingModalOpen(true);
    setReason('');
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!selectedSlot) {
      addToast('Please choose an available time slot', 'error');
      return;
    }
    if (!reason) {
      addToast('Please enter the primary reason or symptoms', 'error');
      return;
    }

    setBookingInProgress(true);
    try {
      const res = await api.bookAppointment({
        doctorId: selectedDoctor._id,
        appointmentDate: bookingDate,
        timeSlot: selectedSlot,
        reason
      });

      if (res.success) {
        addToast(`Appointment confirmed with ${selectedDoctor.name}!`, 'success');
        setBookingModalOpen(false);
        setActiveTab('my-appointments');
        fetchDoctorsAndAppointments();
      } else {
        addToast(res.message || 'Slot collision occurred. Please select another slot.', 'error');
      }
    } catch (err) {
      addToast('Booking failed. Please try again.', 'error');
    } finally {
      setBookingInProgress(false);
    }
  };

  const handleCancelBooking = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      const res = await api.cancelAppointment(id);
      if (res.success) {
        addToast('Appointment cancelled successfully', 'info');
        fetchDoctorsAndAppointments();
      }
    } catch (err) {
      addToast('Failed to cancel appointment', 'error');
    }
  };

  const handleOpenReschedule = (app) => {
    setAppointmentToReschedule(app);
    const d = new Date();
    d.setDate(d.getDate() + 3);
    setNewDate(d.toISOString().split('T')[0]);
    setNewSlot(app.timeSlot || '10:00 AM');
    setRescheduleModalOpen(true);
  };

  const handleConfirmReschedule = async (e) => {
    e.preventDefault();
    try {
      const res = await api.rescheduleAppointment(appointmentToReschedule._id, {
        appointmentDate: newDate,
        timeSlot: newSlot
      });
      if (res.success) {
        addToast('Consultation rescheduled successfully', 'success');
        setRescheduleModalOpen(false);
        fetchDoctorsAndAppointments();
      } else {
        addToast(res.message || 'Slot occupied', 'error');
      }
    } catch (err) {
      addToast('Failed to reschedule', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Doctor Discovery & Consultations
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Real-time slot availability verification and specialist consultation scheduling
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex items-center p-1 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700">
          <button
            onClick={() => setActiveTab('doctors')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'doctors'
                ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-sm'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900'
            }`}
          >
            Find Specialists ({doctors.length})
          </button>
          <button
            onClick={() => setActiveTab('my-appointments')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'my-appointments'
                ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-sm'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900'
            }`}
          >
            My Appointments ({myAppointments.length})
          </button>
        </div>
      </div>

      {activeTab === 'doctors' ? (
        <>
          {/* Filters & Search */}
          <div className="cs-card flex flex-col md:flex-row md:items-center justify-between gap-4 p-4">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
              {SPECIALTIES.map((spec) => (
                <button
                  key={spec}
                  onClick={() => setSelectedSpecialty(spec)}
                  style={{
                    backgroundColor: selectedSpecialty === spec ? 'var(--accent)' : 'transparent',
                    color: selectedSpecialty === spec ? '#ffffff' : 'var(--text-muted)'
                  }}
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all"
                >
                  {spec}
                </button>
              ))}
            </div>

            <div className="relative min-w-[260px]">
              <Search className="w-4 h-4 absolute left-3 top-2.5" style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                value={searchDoc}
                onChange={(e) => setSearchDoc(e.target.value)}
                placeholder="Search by doctor name..."
                className="cs-input w-full pl-9 pr-3 py-2 text-xs"
              />
            </div>
          </div>

          {/* Doctors Cards Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SkeletonLoader count={4} className="h-44 w-full" />
            </div>
          ) : doctors.length === 0 ? (
            <div className="cs-card p-12 text-center">
              <Stethoscope className="w-8 h-8 mx-auto mb-2" style={{ color: 'var(--accent)' }} />
              <h3 className="text-sm font-semibold" style={{ color: 'var(--text-main)' }}>No doctors found</h3>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                Try selecting "All" specialties to see all specialists.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {doctors.map((doc) => (
                <div
                  key={doc._id}
                  className="cs-card card-hover p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-ink)' }}
                          className="w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-base"
                        >
                          {doc.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                        </div>
                        <div>
                          <h3 className="font-serif font-bold text-base" style={{ color: 'var(--text-main)' }}>
                            {doc.name}
                          </h3>
                          <span className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                            {doc.specialty} • {doc.qualifications}
                          </span>
                        </div>
                      </div>

                      <div
                        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-ink)' }}
                        className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold"
                      >
                        <Star className="w-3.5 h-3.5 fill-current" />
                        <span>{doc.rating}</span>
                        <span className="text-[10px] opacity-70 font-normal">({doc.reviewsCount})</span>
                      </div>
                    </div>

                    <p className="text-xs mt-3 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                      {doc.about}
                    </p>

                    <div className="mt-4 pt-3 border-t grid grid-cols-2 gap-2 text-xs" style={{ borderColor: 'var(--border-soft)', color: 'var(--text-muted)' }}>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" />
                        <span className="truncate">{doc.hospital}</span>
                      </div>
                      <div className="flex items-center gap-1.5 justify-end font-semibold" style={{ color: 'var(--text-main)' }}>
                        <span>Fee: ₹{doc.consultationFee}</span>
                      </div>
                    </div>

                    <div className="mt-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      Available: {doc.availableDays.join(', ')}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t flex items-center justify-between" style={{ borderColor: 'var(--border-soft)' }}>
                    <span className="text-xs font-semibold flex items-center gap-1" style={{ color: 'var(--accent)' }}>
                      <Clock className="w-3.5 h-3.5" />
                      {doc.timeSlots.length} Slots Daily
                    </span>

                    <button
                      onClick={() => handleOpenBooking(doc)}
                      className="btn-shine cs-btn px-5 py-2 text-xs font-semibold shadow-sm flex items-center gap-1.5"
                    >
                      Book Slot
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        /* My Appointments Section */
        <div className="space-y-4">
          {myAppointments.length === 0 ? (
            <div className="p-12 text-center rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50">
              <Calendar className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
              <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">No scheduled appointments</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                Browse our specialist directory above to book your first health consultation.
              </p>
              <button
                onClick={() => setActiveTab('doctors')}
                className="mt-4 px-4 py-2 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-xs font-semibold hover:bg-zinc-800 dark:hover:bg-zinc-100"
              >
                Browse Doctors
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myAppointments.map((app) => (
                <div
                  key={app._id}
                  className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          {app.doctorId?.specialty || 'General Consultation'}
                        </span>
                        <h4 className="font-bold text-base text-zinc-900 dark:text-zinc-100 mt-0.5">
                          {app.doctorId?.name || 'Dr. Sarah Jenkins'}
                        </h4>
                      </div>

                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                          app.status === 'confirmed'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
                            : app.status === 'completed'
                            ? 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300'
                        }`}
                      >
                        {app.status}
                      </span>
                    </div>

                    <div className="mt-3 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-700/60 text-xs space-y-1.5">
                      <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
                        <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                        <span className="font-semibold">
                          {new Date(app.appointmentDate).toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </span>
                        <span>•</span>
                        <Clock className="w-3.5 h-3.5 text-zinc-400" />
                        <span>{app.timeSlot}</span>
                      </div>

                      <div className="text-zinc-500 italic">
                        Reason: "{app.reason}"
                      </div>

                      {app.notes && (
                        <div className="pt-1.5 border-t border-zinc-200/60 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300">
                          <span className="font-semibold">Doctor Note: </span>
                          {app.notes}
                        </div>
                      )}

                      {app.prescription && (
                        <div className="text-emerald-700 dark:text-emerald-400 font-medium">
                          <span className="font-semibold">Rx: </span>
                          {app.prescription}
                        </div>
                      )}
                    </div>
                  </div>

                  {app.status === 'confirmed' && (
                    <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-end gap-3 text-xs">
                      <button
                        onClick={() => handleOpenReschedule(app)}
                        className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 font-semibold flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reschedule
                      </button>

                      <button
                        onClick={() => handleCancelBooking(app._id)}
                        className="text-rose-600 dark:text-rose-400 hover:underline font-semibold"
                      >
                        Cancel Booking
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Booking Modal */}
      {selectedDoctor && (
        <Modal
          isOpen={bookingModalOpen}
          onClose={() => setBookingModalOpen(false)}
          title={`Book Consultation with ${selectedDoctor.name}`}
          subtitle={`${selectedDoctor.specialty} • Consultation Fee: ₹${selectedDoctor.consultationFee}`}
        >
          <form onSubmit={handleConfirmBooking} className="space-y-4">
            {/* Date Picker */}
            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                Select Appointment Date
              </label>
              <input
                type="date"
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                required
                className="w-full py-2 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Time Slot Picker with real-time slot checking */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                  Select Time Slot
                </label>
                {checkingSlots && (
                  <span className="text-[11px] text-zinc-400 animate-pulse">
                    Checking slot availability...
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {availableSlots.map(({ slot, isAvailable }) => (
                  <button
                    key={slot}
                    type="button"
                    disabled={!isAvailable}
                    onClick={() => setSelectedSlot(slot)}
                    className={`py-2 px-2.5 rounded-xl text-xs font-medium border text-center transition-all ${
                      selectedSlot === slot
                        ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 border-zinc-900 dark:border-white shadow-sm'
                        : isAvailable
                        ? 'bg-zinc-50 dark:bg-zinc-800/60 border-zinc-200 dark:border-zinc-700 hover:border-zinc-400 text-zinc-700 dark:text-zinc-300'
                        : 'bg-zinc-100/60 dark:bg-zinc-900/40 border-zinc-200/50 dark:border-zinc-800 text-zinc-400 dark:text-zinc-600 cursor-not-allowed line-through'
                    }`}
                  >
                    {slot}
                    <div className="text-[9px] mt-0.5 font-normal">
                      {isAvailable ? 'Available' : 'Booked'}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Reason */}
            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                Consultation Reason / Symptoms
              </label>
              <textarea
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Regular cardiovascular review, follow-up on recent lipid test."
                required
                className="w-full p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-500 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Smart scheduling automatically guarantees conflict-free slot booking with your chosen specialist.</span>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={() => setBookingModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-600 dark:text-zinc-400"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={bookingInProgress || !selectedSlot}
                className="px-5 py-2 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-xs font-semibold hover:bg-zinc-800 dark:hover:bg-zinc-100 disabled:opacity-50 transition-all shadow-sm"
              >
                {bookingInProgress ? 'Confirming...' : 'Confirm Consultation'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Reschedule Modal */}
      {appointmentToReschedule && (
        <Modal
          isOpen={rescheduleModalOpen}
          onClose={() => setRescheduleModalOpen(false)}
          title="Reschedule Consultation"
          subtitle={`With ${appointmentToReschedule.doctorId?.name}`}
        >
          <form onSubmit={handleConfirmReschedule} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                New Date
              </label>
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                required
                className="w-full py-2 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                New Time Slot
              </label>
              <select
                value={newSlot}
                onChange={(e) => setNewSlot(e.target.value)}
                className="w-full py-2 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={() => setRescheduleModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-600 dark:text-zinc-400"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-xs font-semibold hover:bg-zinc-800 dark:hover:bg-zinc-100"
              >
                Update Slot
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
