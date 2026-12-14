import React, { useState, useEffect } from 'react';
import {
  HeartPulse,
  Moon,
  Droplets,
  Footprints,
  Download,
  Plus,
  Calendar
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Modal } from '../components/common/Modal';
import { StatCard } from '../components/common/StatCard';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { ScrollSlide } from '../components/common/ScrollSlide';

export const WellnessPage = () => {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    weight: user?.weight || 65,
    sleepHours: 7.5,
    sleepQuality: 'Good',
    waterIntakeMl: 2500,
    steps: 8000,
    caloriesBurned: 400,
    mood: 'Happy',
    systolic: 120,
    diastolic: 80,
    heartRate: 72,
    notes: ''
  });

  const fetchData = async () => {
    try {
      const [historyRes, summaryRes] = await Promise.all([
        api.getWellnessHistory(14),
        api.getWellnessSummary()
      ]);

      if (historyRes.success) setLogs(historyRes.logs || []);
      if (summaryRes.success) setSummary(summaryRes.summary);
    } catch (err) {
      console.error('Error fetching wellness logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleExportCSV = () => {
    const token = localStorage.getItem('caresync_token');
    fetch('/api/wellness/export/csv', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((res) => res.blob())
      .then((blob) => {
        const downloadUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = `caresync_vitals_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        addToast('Vitals CSV exported successfully!', 'success');
      })
      .catch(() => addToast('Failed to export CSV', 'error'));
  };

  const handleSaveLog = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.logWellness({
        date: form.date || new Date().toISOString().split('T')[0],
        weight: form.weight ? Number(form.weight) : undefined,
        sleepHours: Number(form.sleepHours) || 7,
        sleepQuality: form.sleepQuality,
        waterIntakeMl: Number(form.waterIntakeMl) || 2000,
        steps: Number(form.steps) || 6000,
        caloriesBurned: Number(form.caloriesBurned) || 350,
        mood: form.mood,
        bloodPressure: {
          systolic: Number(form.systolic) || 120,
          diastolic: Number(form.diastolic) || 80
        },
        heartRate: Number(form.heartRate) || 72,
        notes: form.notes
      });

      if (res.success) {
        addToast('Vitals entry saved successfully!', 'success');
        setModalOpen(false);
        setForm((prev) => ({ ...prev, notes: '' }));
        fetchData();
      } else {
        addToast(res.message || 'Could not save entry', 'error');
      }
    } catch (err) {
      addToast('Error saving vitals log', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <SkeletonLoader count={4} className="h-24 w-full" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <ScrollSlide direction="left" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold" style={{ color: 'var(--text-main)' }}>
            Daily Vitals Tracker
          </h1>
          <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            Log vitals by date, monitor 7-day averages, and export your health records
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-soft)',
              color: 'var(--text-main)'
            }}
            className="px-4 py-2.5 rounded-full border text-xs font-semibold hover:opacity-85 transition-opacity shadow-sm flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            Export CSV
          </button>

          <button
            onClick={() => setModalOpen(true)}
            className="btn-shine cs-btn px-5 py-2.5 text-xs font-semibold shadow-sm flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Log Vitals Entry
          </button>
        </div>
      </ScrollSlide>

      {/* 7-Day Aggregation Summary Cards */}
      <ScrollSlide direction="up" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Avg Sleep"
          value={summary?.avgSleep || 7.5}
          unit="hrs"
          icon={Moon}
          subtitle="Target: 8.0 hrs"
        />
        <StatCard
          title="Avg Hydration"
          value={summary?.avgWater || 2500}
          unit="ml"
          icon={Droplets}
          subtitle={`≈ ${Math.round((summary?.avgWater || 2500) / 250)} glasses/day`}
        />
        <StatCard
          title="Avg Steps"
          value={(summary?.avgSteps || 8420).toLocaleString()}
          unit="steps"
          icon={Footprints}
          subtitle={`${summary?.avgCaloriesBurned || 420} kcal avg burned`}
        />
        <StatCard
          title="Latest Weight"
          value={summary?.latestWeight || user?.weight || 65}
          unit="kg"
          icon={HeartPulse}
          trend={`${logs.length} Logs`}
          subtitle="Synced with profile"
        />
      </ScrollSlide>

      {/* Simple Clean Recent Vitals Cards (Replaced Complex Table) */}
      <ScrollSlide direction="up" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-serif font-bold" style={{ color: 'var(--text-main)' }}>
            Recent Vitals Logs
          </h2>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Showing {logs.length} recent entries
          </span>
        </div>

        {logs.length === 0 ? (
          <div className="cs-card p-10 text-center">
            <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
              No vitals logged yet. Click "Log Vitals Entry" to record today's measurements.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {logs.map((log) => (
              <div key={log._id} className="cs-card card-hover p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--text-main)' }}>
                    <Calendar className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                    <span>
                      {new Date(log.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </span>
                  </div>
                  <span
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-ink)' }}
                    className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                  >
                    {log.mood || 'Happy'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                  <div className="p-2 rounded-xl" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                    <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Sleep</div>
                    <div className="text-xs font-bold mt-0.5" style={{ color: 'var(--text-main)' }}>
                      {log.sleepHours}h
                    </div>
                  </div>
                  <div className="p-2 rounded-xl" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                    <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Water</div>
                    <div className="text-xs font-bold mt-0.5" style={{ color: 'var(--text-main)' }}>
                      {log.waterIntakeMl}ml
                    </div>
                  </div>
                  <div className="p-2 rounded-xl" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                    <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Steps</div>
                    <div className="text-xs font-bold mt-0.5" style={{ color: 'var(--text-main)' }}>
                      {(log.steps || 0).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] pt-1" style={{ color: 'var(--text-muted)' }}>
                  <span>
                    BP: {log.bloodPressure?.systolic || 120}/{log.bloodPressure?.diastolic || 80} mmHg
                  </span>
                  <span>HR: {log.heartRate || 72} bpm</span>
                </div>

                {log.notes && (
                  <p className="text-xs italic pt-2 border-t line-clamp-2" style={{ borderColor: 'var(--border-soft)', color: 'var(--text-muted)' }}>
                    "{log.notes}"
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </ScrollSlide>

      {/* Log Entry Modal with Date Picker */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Log Vitals Entry"
        subtitle="Select a date and record your daily physical measurements"
      >
        <form onSubmit={handleSaveLog} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                Entry Date
              </label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                required
                className="cs-input w-full py-2 px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                Weight (kg)
              </label>
              <input
                type="number"
                step="0.1"
                min="20"
                max="300"
                value={form.weight}
                onChange={(e) => setForm({ ...form, weight: e.target.value })}
                required
                className="cs-input w-full py-2 px-3 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                Sleep (hrs)
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="24"
                value={form.sleepHours}
                onChange={(e) => setForm({ ...form, sleepHours: e.target.value })}
                required
                className="cs-input w-full py-2 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                Water (ml)
              </label>
              <input
                type="number"
                step="250"
                min="0"
                value={form.waterIntakeMl}
                onChange={(e) => setForm({ ...form, waterIntakeMl: e.target.value })}
                required
                className="cs-input w-full py-2 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                Steps
              </label>
              <input
                type="number"
                min="0"
                value={form.steps}
                onChange={(e) => setForm({ ...form, steps: e.target.value })}
                required
                className="cs-input w-full py-2 px-3 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                Systolic BP
              </label>
              <input
                type="number"
                value={form.systolic}
                onChange={(e) => setForm({ ...form, systolic: e.target.value })}
                className="cs-input w-full py-2 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                Diastolic BP
              </label>
              <input
                type="number"
                value={form.diastolic}
                onChange={(e) => setForm({ ...form, diastolic: e.target.value })}
                className="cs-input w-full py-2 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                Heart Rate
              </label>
              <input
                type="number"
                value={form.heartRate}
                onChange={(e) => setForm({ ...form, heartRate: e.target.value })}
                className="cs-input w-full py-2 px-3 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                Mood
              </label>
              <select
                value={form.mood}
                onChange={(e) => setForm({ ...form, mood: e.target.value })}
                className="cs-input w-full py-2 px-3 text-sm"
              >
                {['Energetic', 'Happy', 'Calm', 'Neutral', 'Tired', 'Stressed', 'Sick'].map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                Sleep Quality
              </label>
              <select
                value={form.sleepQuality}
                onChange={(e) => setForm({ ...form, sleepQuality: e.target.value })}
                className="cs-input w-full py-2 px-3 text-sm"
              >
                {['Poor', 'Fair', 'Good', 'Excellent'].map((sq) => (
                  <option key={sq} value={sq}>{sq}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
              Notes
            </label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Any activity or wellness notes for this date..."
              className="cs-input w-full p-2.5 text-sm"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-full text-xs font-semibold"
              style={{ color: 'var(--text-muted)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-shine cs-btn px-6 py-2.5 text-xs font-semibold shadow-sm disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Vitals Entry'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
