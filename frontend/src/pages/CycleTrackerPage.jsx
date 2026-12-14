import React, { useState } from 'react';
import {
  CalendarHeart,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  CheckCircle2,
  RotateCcw
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { ScrollSlide } from '../components/common/ScrollSlide';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const SYMPTOMS = ['Cramps', 'Fatigue', 'Cravings', 'Mood Swings', 'Bloating', 'Headache', 'Balanced'];

const formatDateKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const CycleTrackerPage = () => {
  const { isAuthenticated } = useAuth();
  const { addToast } = useToast();

  // 3-Question Carousel State
  const [step, setStep] = useState(0); // 0, 1, 2
  const [lastPeriodDate, setLastPeriodDate] = useState(
    () => localStorage.getItem('cs_cycle_last_date') || new Date(Date.now() - 10 * 86400000).toISOString().split('T')[0]
  );
  const [periodDuration, setPeriodDuration] = useState(
    () => Number(localStorage.getItem('cs_cycle_duration') || 5)
  );
  const [cycleLength, setCycleLength] = useState(
    () => Number(localStorage.getItem('cs_cycle_length') || 28)
  );
  const [showCalendar, setShowCalendar] = useState(
    () => localStorage.getItem('cs_cycle_tracked') === 'true'
  );
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);

  const handleTrackNow = () => {
    localStorage.setItem('cs_cycle_last_date', lastPeriodDate);
    localStorage.setItem('cs_cycle_duration', String(periodDuration));
    localStorage.setItem('cs_cycle_length', String(cycleLength));
    localStorage.setItem('cs_cycle_tracked', 'true');
    setShowCalendar(true);
    addToast('3-Month Period Calendar generated!', 'success');
  };

  // Compute expected period days and fertile/ovulation days over the next 4 cycles (covers 3+ months)
  const buildPredictedSets = () => {
    const periodDays = new Set();
    const fertileDays = new Set();

    const baseStart = new Date(`${lastPeriodDate}T00:00:00`);
    if (isNaN(baseStart.getTime())) return { periodDays, fertileDays, nextPeriodStart: new Date() };

    let nextPeriodStart = new Date(baseStart);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Advance cycles until we find upcoming cycles + cover 4 cycles forward
    while (nextPeriodStart < today) {
      nextPeriodStart = new Date(nextPeriodStart.getTime() + cycleLength * 86400000);
    }

    for (let c = -1; c < 4; c++) {
      const cycleStart = new Date(nextPeriodStart.getTime() + c * cycleLength * 86400000);
      for (let d = 0; d < periodDuration; d++) {
        const pd = new Date(cycleStart.getTime() + d * 86400000);
        periodDays.add(formatDateKey(pd));
      }
      // Ovulation ~14 days before next cycle
      const ovulationOffset = Math.max(10, cycleLength - 14);
      for (let f = ovulationOffset - 2; f <= ovulationOffset + 1; f++) {
        const fd = new Date(cycleStart.getTime() + f * 86400000);
        fertileDays.add(formatDateKey(fd));
      }
    }

    return { periodDays, fertileDays, nextPeriodStart };
  };

  const { periodDays, fertileDays, nextPeriodStart } = buildPredictedSets();

  // Build next 3 consecutive months starting from current month
  const now = new Date();
  const threeMonths = [0, 1, 2].map((offset) => {
    const firstDay = new Date(now.getFullYear(), now.getMonth() + offset, 1);
    const year = firstDay.getFullYear();
    const month = firstDay.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startWeekday = firstDay.getDay();

    const cells = [];
    for (let i = 0; i < startWeekday; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(new Date(year, month, day));
    }

    return {
      label: firstDay.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      cells
    };
  });

  const toggleSymptom = async (sym) => {
    const next = selectedSymptoms.includes(sym)
      ? selectedSymptoms.filter((s) => s !== sym)
      : [...selectedSymptoms, sym];
    setSelectedSymptoms(next);

    if (isAuthenticated) {
      try {
        await api.logWellness({
          date: new Date().toISOString().split('T')[0],
          notes: `Cycle Care Symptom Check: ${next.join(', ') || 'Cleared'}`
        });
      } catch {
        // silent fallback
      }
    }
  };

  const todayKey = formatDateKey(new Date());

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <ScrollSlide direction="left" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-ink)' }}
            className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-semibold mb-1.5"
          >
            <CalendarHeart className="w-3.5 h-3.5" />
            Personalized Period Tracker
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold" style={{ color: 'var(--text-main)' }}>
            Cycle Care & 3-Month Forecast
          </h1>
          <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            Answer three easy questions to generate your customized 3-month period calendar
          </p>
        </div>

        {showCalendar && (
          <button
            onClick={() => {
              setStep(0);
              setShowCalendar(false);
            }}
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-soft)',
              color: 'var(--text-main)'
            }}
            className="self-start sm:self-auto px-4 py-2.5 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-85"
          >
            <RotateCcw className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
            Update 3 Questions
          </button>
        )}
      </ScrollSlide>

      {/* ===================================================================== */}
      {/* 3-QUESTION CUSTOMIZED PERIOD TRACKER CAROUSEL                         */}
      {/* ===================================================================== */}
      <ScrollSlide direction="up">
        <div
          style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-soft)' }}
          className="p-6 sm:p-10 rounded-[30px] border shadow-sm"
        >
          <div className="max-w-2xl mx-auto text-center space-y-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                <Sparkles className="w-4 h-4" />
                <span>Question {step + 1} of 3</span>
              </div>
              <h2 className="text-xl sm:text-3xl font-serif font-bold" style={{ color: 'var(--text-main)' }}>
                Answer three easy questions and get a customized period tracker!
              </h2>
            </div>

            {/* Carousel Dots */}
            <div className="flex items-center justify-center gap-2">
              {[0, 1, 2].map((i) => (
                <button
                  key={i}
                  onClick={() => setStep(i)}
                  style={{ backgroundColor: step === i ? 'var(--accent)' : 'var(--border-soft)' }}
                  className={`h-2 rounded-full transition-all duration-300 ${step === i ? 'w-8' : 'w-2.5'}`}
                />
              ))}
            </div>

            {/* Carousel Slide Card */}
            <div className="cs-card p-6 sm:p-8 min-h-[210px] flex flex-col items-center justify-center space-y-5 animate-fade-in">
              {step === 0 && (
                <div key="q1" className="w-full max-w-sm space-y-4 animate-fade-in">
                  <h3 className="font-serif font-bold text-xl" style={{ color: 'var(--text-main)' }}>
                    1. Date of your last period?
                  </h3>
                  <input
                    type="date"
                    value={lastPeriodDate}
                    onChange={(e) => setLastPeriodDate(e.target.value)}
                    className="cs-input w-full py-3 px-4 text-sm font-semibold text-center"
                  />
                </div>
              )}

              {step === 1 && (
                <div key="q2" className="w-full max-w-md space-y-4 animate-fade-in">
                  <h3 className="font-serif font-bold text-xl" style={{ color: 'var(--text-main)' }}>
                    2. How long did it last?
                  </h3>
                  <div className="flex flex-wrap justify-center gap-2">
                    {[3, 4, 5, 6, 7, 8].map((days) => (
                      <button
                        key={days}
                        type="button"
                        onClick={() => setPeriodDuration(days)}
                        style={{
                          backgroundColor: periodDuration === days ? 'var(--accent)' : 'var(--bg-subtle)',
                          color: periodDuration === days ? '#ffffff' : 'var(--text-main)'
                        }}
                        className="px-4 py-2 rounded-full text-xs font-semibold transition-all hover:scale-105"
                      >
                        {days} Days
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div key="q3" className="w-full max-w-md space-y-4 animate-fade-in">
                  <h3 className="font-serif font-bold text-xl" style={{ color: 'var(--text-main)' }}>
                    3. What’s your usual cycle length?
                  </h3>
                  <div className="space-y-3">
                    <div className="text-2xl font-serif font-bold" style={{ color: 'var(--accent)' }}>
                      {cycleLength} Days
                    </div>
                    <input
                      type="range"
                      min={21}
                      max={40}
                      value={cycleLength}
                      onChange={(e) => setCycleLength(Number(e.target.value))}
                      className="w-full accent-[var(--accent)] cursor-pointer"
                    />
                    <div className="flex justify-between text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      <span>21 Days</span>
                      <span>28 Days (Typical)</span>
                      <span>40 Days</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Carousel Navigation Buttons */}
              <div className="flex items-center justify-between w-full pt-3 border-t" style={{ borderColor: 'var(--border-soft)' }}>
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  disabled={step === 0}
                  style={{ color: 'var(--text-muted)' }}
                  className="px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-35"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </button>

                {step < 2 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => s + 1)}
                    className="btn-shine cs-btn px-6 py-2.5 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    Next Question
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleTrackNow}
                    className="btn-shine cs-btn px-7 py-2.5 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 shadow-md"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Track Now
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </ScrollSlide>

      {/* ===================================================================== */}
      {/* 3-MONTH PREDICTED PERIOD CALENDAR                                     */}
      {/* ===================================================================== */}
      {showCalendar && (
        <ScrollSlide direction="up" className="space-y-6">
          {/* Summary Banner + Legend */}
          <div className="cs-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                Next Expected Period
              </span>
              <h3 className="text-xl sm:text-2xl font-serif font-bold mt-0.5" style={{ color: 'var(--text-main)' }}>
                {nextPeriodStart.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </h3>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                Duration: {periodDuration} days • Cycle Length: {cycleLength} days
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
              <span className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
                Expected Period
              </span>
              <span className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: 'var(--accent-soft)', border: '1px solid var(--accent)' }} />
                Ovulation / Fertile Window
              </span>
              <span className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-full border-2" style={{ borderColor: 'var(--text-main)' }} />
                Today
              </span>
            </div>
          </div>

          {/* 3-Month Side-by-Side Calendar Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {threeMonths.map((m) => (
              <div key={m.label} className="cs-card p-5 space-y-4">
                <h4 className="font-serif font-bold text-lg text-center" style={{ color: 'var(--text-main)' }}>
                  {m.label}
                </h4>

                <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase" style={{ color: 'var(--text-muted)' }}>
                  {WEEKDAYS.map((wd) => (
                    <div key={wd} className="py-1">{wd}</div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
                  {m.cells.map((cellDate, idx) => {
                    if (!cellDate) return <div key={`empty-${idx}`} className="h-9" />;
                    const key = formatDateKey(cellDate);
                    const isPeriod = periodDays.has(key);
                    const isFertile = !isPeriod && fertileDays.has(key);
                    const isToday = key === todayKey;

                    return (
                      <div
                        key={key}
                        style={{
                          backgroundColor: isPeriod
                            ? 'var(--accent)'
                            : isFertile
                            ? 'var(--accent-soft)'
                            : 'transparent',
                          color: isPeriod
                            ? '#ffffff'
                            : isFertile
                            ? 'var(--accent-ink)'
                            : 'var(--text-main)',
                          borderColor: isToday ? 'var(--text-main)' : 'transparent'
                        }}
                        className={`h-9 rounded-full flex items-center justify-center font-semibold transition-transform hover:scale-110 ${
                          isToday ? 'border-2 font-bold' : ''
                        }`}
                        title={isPeriod ? 'Expected Period Day' : isFertile ? 'Fertile / Ovulation Window' : ''}
                      >
                        {cellDate.getDate()}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Simple Quick Symptom Check-In */}
          <div className="cs-card p-6 space-y-3">
            <h4 className="font-serif font-bold text-base" style={{ color: 'var(--text-main)' }}>
              Quick Symptom Check-In
            </h4>
            <div className="flex flex-wrap gap-2">
              {SYMPTOMS.map((sym) => {
                const active = selectedSymptoms.includes(sym);
                return (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => toggleSymptom(sym)}
                    style={{
                      backgroundColor: active ? 'var(--accent)' : 'var(--bg-subtle)',
                      color: active ? '#ffffff' : 'var(--text-main)'
                    }}
                    className="px-4 py-1.5 rounded-full text-xs font-semibold transition-all hover:scale-105"
                  >
                    {sym}
                  </button>
                );
              })}
            </div>
          </div>
        </ScrollSlide>
      )}
    </div>
  );
};
