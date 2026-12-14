import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Droplets,
  Moon,
  Footprints,
  HeartPulse,
  Calendar,
  Clock,
  Stethoscope,
  ChevronLeft,
  ChevronRight,
  Camera,
  CalendarHeart,
  Dumbbell,
  ArrowRight,
  FileText
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { StatCard } from '../components/common/StatCard';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { ScrollSlide } from '../components/common/ScrollSlide';

export const DashboardPage = () => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [nutritionSummary, setNutritionSummary] = useState({ totalCalories: 0 });
  const [slideIdx, setSlideIdx] = useState(0);

  const isFemale = user?.gender === 'Female';

  const carouselSlides = isFemale
    ? [
        {
          badge: 'Daily Wellness Snapshot',
          title: 'Stay Centered, Hydrated & Rested',
          desc: 'Track your sleep, hydration, and daily steps with effortless visual clarity.',
          cta: 'Log Vitals',
          to: '/vitals',
          img: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=85'
        },
        {
          badge: 'Cycle Care',
          title: 'Customized 3-Month Period Calendar',
          desc: 'Answer 3 quick questions to predict your upcoming 3 months and ovulation window.',
          cta: 'Open Cycle Care',
          to: '/cycle',
          img: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=900&q=85'
        },
        {
          badge: 'Snap Plate Nutrition',
          title: 'Simple Everyday Meal Balance',
          desc: 'Scan or select your daily meals and review your calories without the clutter.',
          cta: 'Open Snap Plate',
          to: '/nutrition',
          img: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=900&q=85'
        }
      ]
    : [
        {
          badge: 'Daily Performance Snapshot',
          title: 'Strength, Heart Health & Steady Recovery',
          desc: 'Keep your hydration, cardio steps, and restful sleep aligned every single day.',
          cta: 'Log Vitals',
          to: '/vitals',
          img: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=900&q=85'
        },
        {
          badge: "Men's Vitality Lab",
          title: 'Heart Zones, Workouts & Checkups',
          desc: 'Log strength & cardio sessions, monitor resting heart rate, and track preventive screenings.',
          cta: 'Open Vitality Lab',
          to: '/vitality',
          img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=85'
        },
        {
          badge: 'Snap Plate Nutrition',
          title: 'Clean Protein & Calorie Tracking',
          desc: 'Scan everyday meals in seconds to keep your protein and energy on target.',
          cta: 'Open Snap Plate',
          to: '/nutrition',
          img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=85'
        }
      ];

  const fetchDashboardData = async () => {
    try {
      const [sumRes, appRes, nutRes] = await Promise.all([
        api.getWellnessSummary(),
        api.getMyAppointments(),
        api.getMeals()
      ]);

      if (sumRes.success) setSummary(sumRes.summary);
      if (appRes.success) setAppointments(appRes.appointments || []);
      if (nutRes.success) setNutritionSummary(nutRes.summary || { totalCalories: 0 });
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Auto-advance hero carousel smoothly
  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % carouselSlides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [carouselSlides.length]);

  const handleQuickAddWater = async () => {
    try {
      const newWater = (summary?.avgWater || 2000) + 250;
      const res = await api.logWellness({
        waterIntakeMl: newWater,
        date: new Date().toISOString().split('T')[0],
        notes: 'Quick +250ml glass from Today view'
      });
      if (res.success) {
        addToast('+250ml Water logged successfully!', 'success');
        fetchDashboardData();
      }
    } catch {
      addToast('Could not record water intake', 'error');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <SkeletonLoader count={1} className="h-64 w-full" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <SkeletonLoader count={4} className="h-28 w-full" />
        </div>
      </div>
    );
  }

  const upcomingApp = appointments.find((a) => a.status === 'confirmed');
  const activeSlide = carouselSlides[slideIdx];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* 1. CLEAN GREETING HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-ink)' }}
            className="inline-flex px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide uppercase mb-2"
          >
            {isFemale ? 'Female Care Portal' : 'Male Vitality Portal'} • Today
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold" style={{ color: 'var(--text-main)' }}>
            Welcome back, {user?.name?.split(' ')[0] || 'Member'}
          </h1>
          <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to={isFemale ? '/cycle' : '/vitality'}
            className="btn-shine cs-btn px-5 py-2.5 text-xs font-semibold inline-flex items-center gap-2 shadow-sm"
          >
            {isFemale ? <CalendarHeart className="w-4 h-4" /> : <Dumbbell className="w-4 h-4" />}
            <span>{isFemale ? 'Cycle Care' : 'Vitality Lab'}</span>
          </Link>
          <Link
            to="/appointments"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-soft)',
              color: 'var(--text-main)'
            }}
            className="px-4 py-2.5 rounded-full border text-xs font-semibold hover:opacity-85 transition-opacity inline-flex items-center gap-1.5"
          >
            <Stethoscope className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <span>Book Doctor</span>
          </Link>
        </div>
      </div>

      {/* 2. EYE-CATCHING WELLNESS CAROUSEL */}
      <ScrollSlide direction="up">
        <div
          style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-soft)' }}
          className="relative rounded-[30px] border overflow-hidden shadow-sm"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 p-7 sm:p-10 space-y-4">
              <span
                style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--accent-ink)' }}
                className="inline-block px-3.5 py-1 rounded-full text-[11px] font-semibold"
              >
                {activeSlide.badge}
              </span>

              <h2
                key={activeSlide.title}
                className="text-2xl sm:text-4xl font-serif font-bold leading-tight animate-fade-in"
                style={{ color: 'var(--text-main)' }}
              >
                {activeSlide.title}
              </h2>

              <p className="text-xs sm:text-sm leading-relaxed max-w-md" style={{ color: 'var(--text-muted)' }}>
                {activeSlide.desc}
              </p>

              <div className="pt-2 flex items-center gap-4">
                <Link
                  to={activeSlide.to}
                  className="btn-shine cs-btn px-6 py-2.5 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 shadow-sm"
                >
                  <span>{activeSlide.cta}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                {/* Carousel Controls */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSlideIdx((prev) => (prev - 1 + carouselSlides.length) % carouselSlides.length)}
                    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-soft)', color: 'var(--text-main)' }}
                    className="p-2 rounded-full border hover:scale-105 transition-transform"
                    aria-label="Previous slide"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setSlideIdx((prev) => (prev + 1) % carouselSlides.length)}
                    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-soft)', color: 'var(--text-main)' }}
                    className="p-2 rounded-full border hover:scale-105 transition-transform"
                    aria-label="Next slide"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Dots */}
              <div className="flex items-center gap-2 pt-2">
                {carouselSlides.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSlideIdx(idx)}
                    style={{
                      backgroundColor: slideIdx === idx ? 'var(--accent)' : 'var(--border-soft)'
                    }}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      slideIdx === idx ? 'w-6' : 'w-2'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 p-4 sm:p-6">
              <div className="rounded-[24px] overflow-hidden shadow-md aspect-[16/10]">
                <img
                  key={activeSlide.img}
                  src={activeSlide.img}
                  alt={activeSlide.title}
                  className="w-full h-full object-cover animate-fade-in"
                />
              </div>
            </div>
          </div>
        </div>
      </ScrollSlide>

      {/* 3. FOUR CORE IMPORTANT HEALTH METRICS (UNCLUTTERED) */}
      <ScrollSlide direction="up" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Body Mass Index"
          value={user?.bmi || 22.0}
          unit="kg/m²"
          icon={HeartPulse}
          trend={user?.bmiCategory || 'Normal'}
          subtitle={`${user?.height || 168}cm • ${user?.weight || 62}kg`}
        />

        <div className="p-5 cs-card card-hover flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Hydration Today
              </span>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-2xl sm:text-3xl font-serif font-bold" style={{ color: 'var(--text-main)' }}>
                  {summary?.avgWater || 2500}
                </span>
                <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>ml</span>
              </div>
            </div>
            <div className="p-3 rounded-2xl" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-ink)' }}>
              <Droplets className="w-5 h-5" />
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t flex items-center justify-between text-xs" style={{ borderColor: 'var(--border-soft)' }}>
            <span style={{ color: 'var(--text-muted)' }}>
              {Math.round((summary?.avgWater || 2500) / 250)} glasses
            </span>
            <button onClick={handleQuickAddWater} className="font-bold hover:underline" style={{ color: 'var(--accent)' }}>
              + 250ml Glass
            </button>
          </div>
        </div>

        <StatCard
          title="Sleep Average"
          value={summary?.avgSleep || 7.5}
          unit="hrs"
          icon={Moon}
          trend="Restful"
          subtitle="Goal: 8.0 hrs/night"
        />

        <StatCard
          title="Daily Steps"
          value={(summary?.avgSteps || 8420).toLocaleString()}
          unit="steps"
          icon={Footprints}
          trend={`${nutritionSummary.totalCalories || 0} kcal logged`}
          subtitle="Target: 10,000 steps"
        />
      </ScrollSlide>

      {/* 4. UPCOMING CONSULTATION & HEALTH BOOK SHORTCUT */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ScrollSlide direction="left" className="cs-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
                <Calendar className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                Next Appointment
              </span>
              <Link to="/appointments" className="text-xs font-semibold hover:underline" style={{ color: 'var(--accent)' }}>
                Manage →
              </Link>
            </div>

            {upcomingApp ? (
              <div
                style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-soft)' }}
                className="p-4 rounded-2xl border flex items-center justify-between gap-4"
              >
                <div>
                  <h4 className="font-serif font-bold text-base" style={{ color: 'var(--text-main)' }}>
                    {upcomingApp.doctorId?.name || 'Dr. Sarah Jenkins'}
                  </h4>
                  <p className="text-xs font-medium" style={{ color: 'var(--accent)' }}>
                    {upcomingApp.doctorId?.specialty || 'Cardiology'}
                  </p>
                  <div className="flex items-center gap-1.5 text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {new Date(upcomingApp.appointmentDate).toLocaleDateString()} at {upcomingApp.timeSlot}
                    </span>
                  </div>
                </div>
                <span
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-ink)' }}
                  className="px-3 py-1 rounded-full text-[11px] font-semibold capitalize shrink-0"
                >
                  {upcomingApp.status}
                </span>
              </div>
            ) : (
              <div className="text-center py-6 text-xs" style={{ color: 'var(--text-muted)' }}>
                No upcoming appointment booked yet.{' '}
                <Link to="/appointments" className="font-semibold hover:underline" style={{ color: 'var(--accent)' }}>
                  Find a Doctor →
                </Link>
              </div>
            )}
          </div>
        </ScrollSlide>

        <ScrollSlide direction="right" className="cs-card p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
                <FileText className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                Health Book & AI Reader
              </span>
              <h3 className="font-serif font-bold text-xl" style={{ color: 'var(--text-main)' }}>
                Analyze Lab Reports & Prescriptions
              </h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                Open your Health Book to store documents and use the built-in Report Analyzer & Doctor Handwriting-to-Text assistant.
              </p>
            </div>
            <Camera className="w-8 h-8 shrink-0 hidden sm:block" style={{ color: 'var(--accent)' }} />
          </div>

          <div className="pt-4 flex flex-wrap gap-3">
            <Link to="/records" className="btn-shine cs-btn px-5 py-2.5 text-xs font-semibold inline-flex items-center gap-2">
              Open Health Book
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/nutrition"
              style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-soft)', color: 'var(--text-main)' }}
              className="px-5 py-2.5 rounded-full border text-xs font-semibold hover:opacity-85"
            >
              Snap Plate ({nutritionSummary.totalCalories} kcal)
            </Link>
          </div>
        </ScrollSlide>
      </div>
    </div>
  );
};
