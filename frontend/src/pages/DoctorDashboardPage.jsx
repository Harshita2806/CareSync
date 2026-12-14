import React, { useState, useEffect } from 'react';
import {
  Stethoscope,
  Calendar,
  Clock,
  User,
  CheckCircle2,
  FileEdit,
  ClipboardList,
  AlertCircle
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Modal } from '../components/common/Modal';
import { SkeletonLoader } from '../components/common/SkeletonLoader';

export const DoctorDashboardPage = () => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeApp, setActiveApp] = useState(null);
  const [clinicalModalOpen, setClinicalModalOpen] = useState(false);

  const [clinicalStatus, setClinicalStatus] = useState('completed');
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [prescription, setPrescription] = useState('');

  const fetchDoctorAppointments = async () => {
    try {
      const res = await api.getMyAppointments();
      if (res.success) {
        setAppointments(res.appointments || []);
      }
    } catch (err) {
      console.error('Error fetching doctor appointments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctorAppointments();
  }, []);

  const handleOpenClinicalNotes = (app) => {
    setActiveApp(app);
    setClinicalStatus(app.status || 'completed');
    setClinicalNotes(app.notes || '');
    setPrescription(app.prescription || '');
    setClinicalModalOpen(true);
  };

  const handleSaveClinicalNotes = async (e) => {
    e.preventDefault();
    try {
      const res = await api.updateAppointmentStatus(activeApp._id, {
        status: clinicalStatus,
        notes: clinicalNotes,
        prescription
      });
      if (res.success) {
        addToast('Clinical evaluation & prescription updated!', 'success');
        setClinicalModalOpen(false);
        fetchDoctorAppointments();
      }
    } catch (err) {
      addToast('Failed to update clinical record', 'error');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <SkeletonLoader count={3} className="h-28 w-full" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-zinc-900 dark:bg-zinc-100 flex items-center justify-center text-white dark:text-zinc-900">
            <Stethoscope className="w-6 h-6 text-emerald-400 dark:text-emerald-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              Doctor Clinical Portal
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Healthcare Practitioner Portal • Assigned Patient Clinical Queue
            </p>
          </div>
        </div>

        <div className="text-xs text-zinc-500">
          Logged in as: <span className="font-semibold text-zinc-900 dark:text-zinc-100">{user?.name}</span>
        </div>
      </div>

      {/* Patient Appointments Queue */}
      <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            Assigned Patient Consultations ({appointments.length})
          </h3>
          <span className="text-xs text-zinc-400">
            Authorized Medical Practitioner Access
          </span>
        </div>

        {appointments.length === 0 ? (
          <div className="text-center py-10 text-zinc-400 text-xs">
            No patient appointments currently scheduled.
          </div>
        ) : (
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {appointments.map((app) => (
              <div
                key={app._id}
                className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 p-3 rounded-xl transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                      {app.patientId?.name || 'Patient'}
                    </h4>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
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

                  <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 flex flex-wrap items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                      {new Date(app.appointmentDate).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-zinc-400" />
                      {app.timeSlot}
                    </span>
                    {app.patientId?.bloodGroup && (
                      <span className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-[10px] font-medium">
                        Blood: {app.patientId.bloodGroup}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-1.5 italic">
                    Reason: "{app.reason}"
                  </p>

                  {(app.notes || app.prescription) && (
                    <div className="mt-2 text-xs p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/60 dark:border-zinc-700 space-y-1">
                      {app.notes && (
                        <div>
                          <span className="font-semibold text-zinc-700 dark:text-zinc-300">Notes: </span>
                          {app.notes}
                        </div>
                      )}
                      {app.prescription && (
                        <div className="text-emerald-700 dark:text-emerald-400 font-medium">
                          <span className="font-semibold">Prescription: </span>
                          {app.prescription}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 self-end md:self-center">
                  <button
                    onClick={() => handleOpenClinicalNotes(app)}
                    className="px-3.5 py-2 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-xs font-semibold hover:bg-zinc-800 dark:hover:bg-zinc-100 flex items-center gap-1.5 shadow-sm"
                  >
                    <FileEdit className="w-3.5 h-3.5" />
                    Clinical Review
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Clinical Review Modal */}
      {activeApp && (
        <Modal
          isOpen={clinicalModalOpen}
          onClose={() => setClinicalModalOpen(false)}
          title={`Clinical Review: ${activeApp.patientId?.name}`}
          subtitle={`Reason: ${activeApp.reason} • Slot: ${activeApp.timeSlot}`}
        >
          <form onSubmit={handleSaveClinicalNotes} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                Consultation Status
              </label>
              <select
                value={clinicalStatus}
                onChange={(e) => setClinicalStatus(e.target.value)}
                className="w-full py-2 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                Clinical Diagnosis & Observations
              </label>
              <textarea
                rows={3}
                value={clinicalNotes}
                onChange={(e) => setClinicalNotes(e.target.value)}
                placeholder="Diagnostic impressions, vitals review, lifestyle recommendations..."
                className="w-full p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                Prescription (Rx) & Medications
              </label>
              <textarea
                rows={3}
                value={prescription}
                onChange={(e) => setPrescription(e.target.value)}
                placeholder="e.g. 1. Amoxicillin 500mg tid x 7 days&#10;2. Multivitamin once daily"
                className="w-full p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono text-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={() => setClinicalModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-600 dark:text-zinc-400"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-xs font-semibold hover:bg-zinc-800 dark:hover:bg-zinc-100 shadow-sm"
              >
                Save & Issue to Patient
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
