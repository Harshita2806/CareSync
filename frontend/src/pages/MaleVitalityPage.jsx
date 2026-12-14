import React, { useState } from 'react';
import {
  Dumbbell,
  HeartPulse,
  CheckCircle2,
  Activity,
  Flame,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { ScrollSlide } from '../components/common/ScrollSlide';

const WORKOUT_TYPES = ['Strength Training', 'Brisk Walk / Run', 'Cycling / Cardio', 'Mobility & Core'];

const SCREENING_ITEMS = [
  { id: 'bp', title: 'Blood Pressure Baseline Check', freq: 'Every 6 Months' },
  { id: 'lipid', title: 'Lipid Profile & Cholesterol Panel', freq: 'Annually' },
  { id: 'glucose', title: 'Fasting Blood Glucose & HbA1c', freq: 'Annually' },
  { id: 'vitd', title: 'Vitamin D3 & B12 Levels', freq: 'Annually' }
];

export const MaleVitalityPage = () => {
  const { user, isAuthenticated } = useAuth();
  const { addToast } = useToast();

  const [age, setAge] = useState(user?.age || 25);
  const [restingHr, setRestingHr] = useState(68);
  const [workoutType, setWorkoutType] = useState('Strength Training');
  const [durationMins, setDurationMins] = useState(45);
  const [saving, setSaving] = useState(false);

  const [checkedScreenings, setCheckedScreenings] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cs_male_screenings') || '["bp"]');
    } catch {
      return ['bp'];
    }
  });

  const maxHr = Math.max(150, 220 - Number(age || 25));
  const fatBurnMin = Math.round(maxHr * 0.6);
  const fatBurnMax = Math.round(maxHr * 0.72);
  const cardioMin = Math.round(maxHr * 0.72);
  const cardioMax = Math.round(maxHr * 0.85);
  const estCalories = Math.round(Number(durationMins || 30) * 7.5);

  const handleToggleScreening = (id) => {
    const next = checkedScreenings.includes(id)
      ? checkedScreenings.filter((x) => x !== id)
      : [...checkedScreenings, id];
    setCheckedScreenings(next);
    localStorage.setItem('cs_male_screenings', JSON.stringify(next));
  };

  const handleLogWorkout = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (isAuthenticated) {
        const res = await api.logWellness({
          date: new Date().toISOString().split('T')[0],
          activeMinutes: Number(durationMins),
          caloriesBurned: estCalories,
          heartRate: Number(restingHr),
          mood: 'Energetic',
          notes: `Vitality Lab: ${workoutType} (${durationMins} mins • ${estCalories} kcal burned)`
        });
        if (res.success) {
          addToast(`Logged ${workoutType} (${estCalories} kcal) to Vitals!`, 'success');
        }
      } else {
        addToast('Workout logged locally!', 'success');
      }
    } catch {
      addToast('Could not sync workout', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <ScrollSlide direction="left">
        <span
          style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-ink)' }}
          className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-semibold mb-1.5"
        >
          <Dumbbell className="w-3.5 h-3.5" />
          Men's Fitness, Heart & Preventive Care
        </span>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold" style={{ color: 'var(--text-main)' }}>
          Men's Vitality Lab
        </h1>
        <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          Log strength & cardio sessions, compute target heart-rate training zones, and track preventive checkups
        </p>
      </ScrollSlide>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Workout & Cardio Logger */}
        <ScrollSlide direction="left" className="lg:col-span-6">
          <form onSubmit={handleLogWorkout} className="cs-card p-6 sm:p-7 space-y-5 h-full flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-ink)' }}>
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-serif font-bold text-lg" style={{ color: 'var(--text-main)' }}>
                    Quick Workout & Recovery Log
                  </h2>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Automatically updates your daily active calories in Vitals
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--text-muted)' }}>
                  Session Type
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {WORKOUT_TYPES.map((w) => (
                    <button
                      type="button"
                      key={w}
                      onClick={() => setWorkoutType(w)}
                      style={{
                        backgroundColor: workoutType === w ? 'var(--accent)' : 'var(--bg-subtle)',
                        color: workoutType === w ? '#ffffff' : 'var(--text-main)'
                      }}
                      className="py-2.5 px-3 rounded-2xl text-xs font-semibold transition-all text-center"
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                    Duration (minutes)
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={240}
                    value={durationMins}
                    onChange={(e) => setDurationMins(e.target.value)}
                    className="cs-input w-full py-2.5 px-3 text-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                    Resting Heart Rate (bpm)
                  </label>
                  <input
                    type="number"
                    min={40}
                    max={140}
                    value={restingHr}
                    onChange={(e) => setRestingHr(e.target.value)}
                    className="cs-input w-full py-2.5 px-3 text-sm font-semibold"
                  />
                </div>
              </div>

              <div
                style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-soft)' }}
                className="p-4 rounded-2xl border flex items-center justify-between text-xs"
              >
                <span style={{ color: 'var(--text-muted)' }}>Estimated Active Burn:</span>
                <span className="font-serif font-bold text-base" style={{ color: 'var(--accent)' }}>
                  ~{estCalories} kcal
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="btn-shine cs-btn w-full py-3 text-xs sm:text-sm font-semibold shadow-sm flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              {saving ? 'Logging Session...' : 'Save Workout to Vitals'}
            </button>
          </form>
        </ScrollSlide>

        {/* Right: Heart Rate Zones + Preventive Screening Checklist */}
        <ScrollSlide direction="right" delay={100} className="lg:col-span-6 space-y-6">
          {/* Target Heart Rate Zones */}
          <div className="cs-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HeartPulse className="w-5 h-5" style={{ color: 'var(--accent)' }} />
                <h3 className="font-serif font-bold text-lg" style={{ color: 'var(--text-main)' }}>
                  Target Heart-Rate Zones
                </h3>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span style={{ color: 'var(--text-muted)' }}>Age:</span>
                <input
                  type="number"
                  min={16}
                  max={90}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="cs-input w-16 py-1 px-2 text-center font-bold text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3.5 rounded-2xl" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                <div className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>Fat Burn Zone</div>
                <div className="text-base font-serif font-bold mt-1" style={{ color: 'var(--text-main)' }}>
                  {fatBurnMin}–{fatBurnMax}
                </div>
                <div className="text-[10px]" style={{ color: 'var(--accent)' }}>bpm</div>
              </div>
              <div className="p-3.5 rounded-2xl" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                <div className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>Cardio Endurance</div>
                <div className="text-base font-serif font-bold mt-1" style={{ color: 'var(--text-main)' }}>
                  {cardioMin}–{cardioMax}
                </div>
                <div className="text-[10px]" style={{ color: 'var(--accent)' }}>bpm</div>
              </div>
              <div className="p-3.5 rounded-2xl" style={{ backgroundColor: 'var(--accent-soft)' }}>
                <div className="text-[11px] font-semibold" style={{ color: 'var(--accent-ink)' }}>Max Heart Rate</div>
                <div className="text-base font-serif font-bold mt-1" style={{ color: 'var(--accent-ink)' }}>
                  {maxHr}
                </div>
                <div className="text-[10px]" style={{ color: 'var(--accent-ink)' }}>bpm peak</div>
              </div>
            </div>
          </div>

          {/* Preventive Screening Checklist */}
          <div className="cs-card p-6 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5" style={{ color: 'var(--accent)' }} />
              <h3 className="font-serif font-bold text-lg" style={{ color: 'var(--text-main)' }}>
                Preventive Checkup Tracker
              </h3>
            </div>
            <div className="space-y-2">
              {SCREENING_ITEMS.map((item) => {
                const done = checkedScreenings.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleToggleScreening(item.id)}
                    style={{
                      backgroundColor: done ? 'var(--accent-soft)' : 'var(--bg-page)',
                      borderColor: done ? 'var(--accent)' : 'var(--border-soft)'
                    }}
                    className="w-full p-3 rounded-2xl border flex items-center justify-between text-left transition-all"
                  >
                    <div>
                      <div className="text-xs font-semibold" style={{ color: 'var(--text-main)' }}>
                        {item.title}
                      </div>
                      <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        Recommended: {item.freq}
                      </div>
                    </div>
                    <CheckCircle2
                      className="w-4 h-4 shrink-0"
                      style={{ color: done ? 'var(--accent)' : 'var(--border-soft)' }}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </ScrollSlide>
      </div>
    </div>
  );
};
