import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  UserPlus,
  Clock,
  Trash2,
  Plus,
  Stethoscope,
  CheckCircle2,
  X
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Modal } from '../components/common/Modal';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { ScrollSlide } from '../components/common/ScrollSlide';

const STANDARD_SLOTS = [
  '09:00 AM',
  '10:00 AM',
  '11:30 AM',
  '01:30 PM',
  '02:00 PM',
  '03:30 PM',
  '04:00 PM',
  '05:30 PM'
];

const SPECIALTIES = [
  'Cardiology',
  'General Medicine',
  'Dermatology',
  'Orthopedics',
  'Neurology',
  'Pulmonology',
  'Gynecology'
];

export const AdminDashboardPage = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [customSlotMap, setCustomSlotMap] = useState({});
  const { addToast } = useToast();

  const [newDoc, setNewDoc] = useState({
    name: '',
    specialty: 'General Medicine',
    qualifications: 'MBBS, MD',
    experienceYears: 8,
    hospital: 'CareSync Central Medical Center',
    consultationFee: 650,
    timeSlots: ['09:00 AM', '10:00 AM', '02:00 PM', '04:00 PM']
  });

  const fetchDoctors = async () => {
    try {
      const res = await api.getDoctors('', '', true);
      if (res.success) {
        setDoctors(res.doctors || []);
      }
    } catch {
      addToast('Failed to load doctors directory', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleToggleNewDocSlot = (slot) => {
    setNewDoc((prev) => ({
      ...prev,
      timeSlots: prev.timeSlots.includes(slot)
        ? prev.timeSlots.filter((s) => s !== slot)
        : [...prev.timeSlots, slot]
    }));
  };

  const handleCreateDoctor = async (e) => {
    e.preventDefault();
    if (!newDoc.name) return;
    try {
      const res = await api.createDoctor(newDoc);
      if (res.success) {
        addToast(`Added ${newDoc.name} to Male & Female Doctor Directories!`, 'success');
        setAddModalOpen(false);
        setNewDoc({
          name: '',
          specialty: 'General Medicine',
          qualifications: 'MBBS, MD',
          experienceYears: 8,
          hospital: 'CareSync Central Medical Center',
          consultationFee: 650,
          timeSlots: ['09:00 AM', '10:00 AM', '02:00 PM', '04:00 PM']
        });
        fetchDoctors();
      } else {
        addToast(res.message || 'Could not add doctor', 'error');
      }
    } catch {
      addToast('Error adding doctor', 'error');
    }
  };

  const handleToggleExistingDoctorSlot = async (doc, slot) => {
    const current = doc.timeSlots || [];
    const updated = current.includes(slot)
      ? current.filter((s) => s !== slot)
      : [...current, slot];
    try {
      const res = await api.updateDoctorSlots(doc._id, { timeSlots: updated });
      if (res.success) {
        addToast(`Updated slots for ${doc.name}`, 'success');
        fetchDoctors();
      }
    } catch {
      addToast('Failed to update slots', 'error');
    }
  };

  const handleAddCustomSlot = async (doc) => {
    const val = (customSlotMap[doc._id] || '').trim();
    if (!val) return;
    const updated = [...new Set([...(doc.timeSlots || []), val])];
    try {
      const res = await api.updateDoctorSlots(doc._id, { timeSlots: updated });
      if (res.success) {
        setCustomSlotMap((prev) => ({ ...prev, [doc._id]: '' }));
        addToast(`Added ${val} slot for ${doc.name}`, 'success');
        fetchDoctors();
      }
    } catch {
      addToast('Failed to add slot', 'error');
    }
  };

  const handleToggleActive = async (doc) => {
    try {
      const res = await api.updateDoctorSlots(doc._id, { isActive: !doc.isActive });
      if (res.success) {
        addToast(`${doc.name} is now ${!doc.isActive ? 'Visible' : 'Hidden'} in Doctors section`, 'info');
        fetchDoctors();
      }
    } catch {
      addToast('Failed to update visibility', 'error');
    }
  };

  const handleDeleteDoctor = async (doc) => {
    if (!window.confirm(`Remove ${doc.name} from directory?`)) return;
    try {
      const res = await api.deleteDoctor(doc._id);
      if (res.success) {
        addToast(`Removed ${doc.name}`, 'info');
        fetchDoctors();
      }
    } catch {
      addToast('Failed to remove doctor', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <ScrollSlide direction="left" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-ink)' }}
            className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-semibold mb-1.5"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Admin Control Desk
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold" style={{ color: 'var(--text-main)' }}>
            Manage Doctors & Daily Available Slots
          </h1>
          <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            Doctors and time slots configured here immediately appear in both Male & Female Doctors sections
          </p>
        </div>

        <button
          onClick={() => setAddModalOpen(true)}
          className="btn-shine cs-btn px-5 py-2.5 text-xs font-semibold shadow-sm inline-flex items-center gap-1.5"
        >
          <UserPlus className="w-4 h-4" />
          Add New Doctor
        </button>
      </ScrollSlide>

      {/* Doctors List */}
      {loading ? (
        <SkeletonLoader count={3} className="h-36 w-full" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {doctors.map((doc) => (
            <div key={doc._id} className="cs-card p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-ink)' }}
                    className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                  >
                    <Stethoscope className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-lg" style={{ color: 'var(--text-main)' }}>
                      {doc.name}
                    </h3>
                    <p className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                      {doc.specialty} • ₹{doc.consultationFee}
                    </p>
                    <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      {doc.hospital}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleActive(doc)}
                    style={{
                      backgroundColor: doc.isActive ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                      color: doc.isActive ? 'var(--accent-ink)' : 'var(--text-muted)'
                    }}
                    className="px-3 py-1 rounded-full text-[11px] font-semibold"
                  >
                    {doc.isActive ? 'Active' : 'Hidden'}
                  </button>
                  <button
                    onClick={() => handleDeleteDoctor(doc)}
                    style={{ borderColor: 'var(--border-soft)', color: 'var(--text-muted)' }}
                    className="p-1.5 rounded-full border hover:opacity-75"
                    title="Remove Doctor"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Daily Time Slots Toggle */}
              <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--border-soft)' }}>
                <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                  <Clock className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                  <span>Available Slots for the Day (click to enable/disable):</span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {Array.from(new Set([...STANDARD_SLOTS, ...(doc.timeSlots || [])])).map((slot) => {
                    const active = (doc.timeSlots || []).includes(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => handleToggleExistingDoctorSlot(doc, slot)}
                        style={{
                          backgroundColor: active ? 'var(--accent)' : 'var(--bg-page)',
                          color: active ? '#ffffff' : 'var(--text-muted)',
                          borderColor: active ? 'var(--accent)' : 'var(--border-soft)'
                        }}
                        className="px-3 py-1 rounded-full border text-[11px] font-semibold transition-all"
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>

                {/* Add custom slot */}
                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="text"
                    placeholder="Custom slot e.g. 06:30 PM"
                    value={customSlotMap[doc._id] || ''}
                    onChange={(e) => setCustomSlotMap((p) => ({ ...p, [doc._id]: e.target.value }))}
                    className="cs-input flex-1 py-1.5 px-3 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddCustomSlot(doc)}
                    className="cs-btn px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Slot
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Doctor Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add New Doctor & Daily Slots"
        subtitle="Doctor becomes immediately visible to Male & Female users"
      >
        <form onSubmit={handleCreateDoctor} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                Doctor Name
              </label>
              <input
                type="text"
                value={newDoc.name}
                onChange={(e) => setNewDoc({ ...newDoc, name: e.target.value })}
                placeholder="Dr. Arjun Verma"
                required
                className="cs-input w-full py-2 px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                Specialty
              </label>
              <select
                value={newDoc.specialty}
                onChange={(e) => setNewDoc({ ...newDoc, specialty: e.target.value })}
                className="cs-input w-full py-2 px-3 text-sm"
              >
                {SPECIALTIES.map((sp) => (
                  <option key={sp} value={sp}>{sp}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                Qualifications
              </label>
              <input
                type="text"
                value={newDoc.qualifications}
                onChange={(e) => setNewDoc({ ...newDoc, qualifications: e.target.value })}
                className="cs-input w-full py-2 px-2.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                Exp (Years)
              </label>
              <input
                type="number"
                value={newDoc.experienceYears}
                onChange={(e) => setNewDoc({ ...newDoc, experienceYears: e.target.value })}
                className="cs-input w-full py-2 px-2.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                Fee (₹)
              </label>
              <input
                type="number"
                value={newDoc.consultationFee}
                onChange={(e) => setNewDoc({ ...newDoc, consultationFee: e.target.value })}
                className="cs-input w-full py-2 px-2.5 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
              Hospital / Clinic Name
            </label>
            <input
              type="text"
              value={newDoc.hospital}
              onChange={(e) => setNewDoc({ ...newDoc, hospital: e.target.value })}
              className="cs-input w-full py-2 px-3 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--text-muted)' }}>
              Select Daily Available Time Slots
            </label>
            <div className="flex flex-wrap gap-2">
              {STANDARD_SLOTS.map((slot) => {
                const active = newDoc.timeSlots.includes(slot);
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => handleToggleNewDocSlot(slot)}
                    style={{
                      backgroundColor: active ? 'var(--accent)' : 'var(--bg-subtle)',
                      color: active ? '#ffffff' : 'var(--text-main)'
                    }}
                    className="px-3 py-1.5 rounded-full text-xs font-semibold"
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setAddModalOpen(false)} className="px-4 py-2 text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Cancel
            </button>
            <button type="submit" className="btn-shine cs-btn px-6 py-2.5 text-xs font-semibold">
              Add Doctor to Directory
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
