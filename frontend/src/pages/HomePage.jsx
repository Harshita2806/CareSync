import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  HeartPulse,
  ShieldCheck,
  Stethoscope,
  Sparkles,
  Activity,
  Camera,
  UserPlus,
  User,
  CalendarHeart,
  Sliders,
  Check,
  X,
  Clock,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ScrollSlide, AnimatedProgressBar } from '../components/common/ScrollSlide';

const GENERAL_PATTERN_QUESTIONS = [
  {
    q: 'What is your primary daily wellness priority right now?',
    options: [
      { label: 'Improving sustained energy & avoiding afternoon slumps', driver: 'Metabolic & Energy Balance' },
      { label: 'Better sleep quality and lower daily stress', driver: 'Rest & Stress Recovery' },
      { label: 'Heart health, stamina, and regular physical movement', driver: 'Cardio & Fitness Vitality' },
      { label: 'Organizing lab reports, checkups & preventive screening', driver: 'Preventive Clinical Care' }
    ]
  },
  {
    q: 'How many hours of restful sleep do you average per night?',
    options: [
      { label: 'Under 6 hours — often feel tired on waking', driver: 'Rest & Stress Recovery' },
      { label: '6 to 7 hours — moderately rested', driver: 'Metabolic & Energy Balance' },
      { label: '7.5+ hours — consistent sleep routine', driver: 'Cardio & Fitness Vitality' }
    ]
  },
  {
    q: 'How consistent are your meals and hydration each day?',
    options: [
      { label: 'Irregular meal times or low water intake', driver: 'Metabolic & Energy Balance' },
      { label: 'Balanced home meals, aiming for better macro tracking', driver: 'Cardio & Fitness Vitality' },
      { label: 'Looking for structured guidance and doctor check-ins', driver: 'Preventive Clinical Care' }
    ]
  }
];

export const HomePage = () => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [quizOpen, setQuizOpen] = useState(false);
  const [quizStep, setQuizStep] = useState(0);
  const [selectedDrivers, setSelectedDrivers] = useState([]);
  const [quizResult, setQuizResult] = useState(() => localStorage.getItem('caresync_pattern') || '');

  // Determine smart destination: if logged in -> role dashboard; if not -> register/login
  const getPortalDestination = () => {
    if (!isAuthenticated) return '/register';
    if (user?.role === 'admin') return '/admin';
    return '/dashboard';
  };

  const handleActionClick = (targetIfLoggedOut = '/login') => {
    if (isAuthenticated) {
      navigate(getPortalDestination());
    } else {
      navigate(targetIfLoggedOut);
    }
  };

  const handleSelectQuizOption = (driver) => {
    const nextDrivers = [...selectedDrivers, driver];
    setSelectedDrivers(nextDrivers);
    if (quizStep + 1 < GENERAL_PATTERN_QUESTIONS.length) {
      setQuizStep(quizStep + 1);
    } else {
      const counts = {};
      nextDrivers.forEach((d) => {
        counts[d] = (counts[d] || 0) + 1;
      });
      const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
      localStorage.setItem('caresync_pattern', top);
      setQuizResult(top);
    }
  };

  const resetQuiz = () => {
    setQuizStep(0);
    setSelectedDrivers([]);
    setQuizResult('');
  };

  const services = [
    {
      title: 'Preventive Vitals & Care',
      desc: 'Track sleep, hydration, steps, blood pressure, and heart rate in one effortless daily log.',
      icon: HeartPulse
    },
    {
      title: 'Snap Plate Nutrition',
      desc: 'Analyze everyday meals with calorie and macronutrient tracking calibrated to real daily diets.',
      icon: Camera
    },
    {
      title: 'Specialist Consultations',
      desc: 'Browse verified clinicians, view live available slots managed daily, and store encrypted reports.',
      icon: Stethoscope
    }
  ];

  const workflowSteps = [
    {
      step: 'Step 01',
      title: 'Create Account by Role',
      desc: 'Sign in or register by choosing Female, Male, or Admin to unlock a personalized color theme and dedicated health workspace.',
      icon: UserPlus,
      actionLabel: isAuthenticated ? 'Go to Your Profile' : 'Create Account / Sign In',
      onClick: () => handleActionClick('/register')
    },
    {
      step: 'Step 02',
      title: 'Male Dashboard & Features',
      desc: 'Steel-blue portal featuring Male Vitality Lab (cardio zones, strength habits & screenings), Today, Vitals, Snap Plate, Doctors & Health Book.',
      icon: User,
      actionLabel: isAuthenticated && user?.gender === 'Male' ? 'Open Male Dashboard' : 'Explore Male Flow',
      onClick: () => handleActionClick('/login')
    },
    {
      step: 'Step 03',
      title: 'Female Dashboard & Features',
      desc: 'Blush-rose portal featuring 3-Month Cycle Care Calendar, Today Carousel, Vitals, Snap Plate, Doctors, Health Book & Goals.',
      icon: CalendarHeart,
      actionLabel: isAuthenticated && user?.gender === 'Female' ? 'Open Female Dashboard' : 'Explore Female Flow',
      onClick: () => handleActionClick('/login')
    },
    {
      step: 'Step 04',
      title: 'Admin Control & Live Slots',
      desc: 'Administrators manage the doctor directory and configure daily available time slots—immediately visible to Male & Female users.',
      icon: Sliders,
      actionLabel: isAuthenticated && user?.role === 'admin' ? 'Open Admin Desk' : 'Access Admin Desk',
      onClick: () => handleActionClick('/login')
    }
  ];

  return (
    <div className="min-h-screen transition-colors duration-300">
      {/* ===================================================================== */}
      {/* 1. HERO SECTION — NEUTRAL SAGE HEALTHCARE (Matching Image 1)          */}
      {/* ===================================================================== */}
      <section
        style={{ backgroundColor: 'var(--bg-subtle)' }}
        className="relative overflow-hidden pt-10 pb-20 sm:pt-16 sm:pb-28"
      >
        {/* Subtle curved transition wave */}
        <div className="absolute bottom-0 left-0 right-0 overflow-hidden leading-none pointer-events-none">
          <svg
            viewBox="0 0 1440 70"
            preserveAspectRatio="none"
            className="w-full h-10 sm:h-16"
            style={{ fill: 'var(--bg-page)' }}
          >
            <path d="M0,25 C440,80 1000,80 1440,25 L1440,70 L0,70 Z" />
          </svg>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6 animate-hero-left">
              <div
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-soft)',
                  color: 'var(--accent-ink)'
                }}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold border shadow-sm"
              >
                <Activity className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                <span>UNIFIED PERSONAL HEALTHCARE</span>
              </div>

              <h1
                className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold leading-[1.12]"
                style={{ color: 'var(--text-main)' }}
              >
                Friendly, modern healthcare for{' '}
                <span className="italic" style={{ color: 'var(--accent)' }}>
                  every step of life
                </span>
              </h1>

              <p
                className="font-serif italic text-base sm:text-lg leading-relaxed max-w-xl"
                style={{ color: 'var(--text-muted)' }}
              >
                Your calm, daily companion for balanced nutrition, vitals tracking, specialist consultations, and continuous recovery—tailored seamlessly for men, women, and care teams.
              </p>

              {/* Buttons */}
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  onClick={() => handleActionClick('/register')}
                  className="btn-shine cs-btn px-7 py-3.5 text-sm font-semibold shadow-md inline-flex items-center gap-2"
                >
                  <span>
                    {isAuthenticated
                      ? user?.role === 'admin'
                        ? 'Open Admin Console'
                        : `Go to ${user?.gender || 'Your'} Dashboard`
                      : 'Create Account / Sign In'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => setQuizOpen(true)}
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-soft)',
                    color: 'var(--text-main)'
                  }}
                  className="px-6 py-3.5 rounded-full border text-sm font-semibold shadow-sm hover:scale-105 transition-all inline-flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  <span>Take 1-Min Pattern Check</span>
                </button>
              </div>

              {quizResult && (
                <div
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent-ink)'
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Your Wellness Pattern: {quizResult}</span>
                </div>
              )}

              {/* 3 Trust Icons matching Image 1 */}
              <div
                className="pt-3 flex flex-wrap items-center gap-6 text-xs font-medium"
                style={{ color: 'var(--text-muted)' }}
              >
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  Personalized Male & Female Portals
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  Real-Time Doctor Scheduling
                </span>
              </div>
            </div>

            {/* Right General Health Care Photo Composition */}
            <div className="lg:col-span-6 relative animate-hero-right">
              <div
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-soft)'
                }}
                className="rounded-[32px] p-3 border shadow-xl overflow-hidden"
              >
                <img
                  src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1000&q=85"
                  alt="Healthcare specialist reviewing wellness chart with patient"
                  className="w-full h-[360px] sm:h-[430px] object-cover rounded-[24px]"
                />
              </div>

              {/* Floating Clean Clinic Metric Pill */}
              <div
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-soft)'
                }}
                className="hidden sm:flex absolute -bottom-4 left-6 px-5 py-3.5 rounded-2xl border shadow-lg items-center gap-3 animate-float"
              >
                <div
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-ink)' }}
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                >
                  <Stethoscope className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold" style={{ color: 'var(--text-main)' }}>
                    Unified Care Ecosystem
                  </div>
                  <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    Vitals • Nutrition • Reports • Doctors
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 2. COMPREHENSIVE CARE SERVICES (Matching Image 1 3-Column Strip)       */}
      {/* ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <ScrollSlide direction="up" className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-4xl font-serif font-bold" style={{ color: 'var(--text-main)' }}>
            Comprehensive Healthcare Modules
          </h2>
          <p className="text-sm mt-2.5" style={{ color: 'var(--text-muted)' }}>
            Thoughtfully organized tools built for both men and women to keep daily wellness simple and measurable.
          </p>
        </ScrollSlide>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {services.map((srv, idx) => {
            const Icon = srv.icon;
            return (
              <ScrollSlide key={srv.title} direction={idx === 0 ? 'left' : idx === 2 ? 'right' : 'up'} delay={idx * 90}>
                <div
                  onClick={() => handleActionClick('/login')}
                  className="cs-card card-hover p-7 h-full flex flex-col justify-between cursor-pointer"
                >
                  <div className="flex items-start gap-4">
                    <div
                      style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-ink)' }}
                      className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-serif font-bold text-lg" style={{ color: 'var(--text-main)' }}>
                        {srv.title}
                      </h3>
                      <p className="text-xs leading-relaxed mt-1.5" style={{ color: 'var(--text-muted)' }}>
                        {srv.desc}
                      </p>
                    </div>
                  </div>

                  <div
                    className="mt-6 text-xs font-semibold inline-flex items-center gap-1"
                    style={{ color: 'var(--accent)' }}
                  >
                    <span>{isAuthenticated ? 'Open Module' : 'Sign In to Access'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </ScrollSlide>
            );
          })}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 3. ANIMATED 4-STEP USER WORKFLOW (Male / Female / Admin Guide)        */}
      {/* ===================================================================== */}
      <section
        style={{ backgroundColor: 'var(--bg-subtle)' }}
        className="py-16 sm:py-24 transition-colors duration-300"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollSlide direction="up" className="text-center max-w-2xl mx-auto mb-12">
            <span
              style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--accent-ink)', borderColor: 'var(--border-soft)' }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold border mb-3"
            >
              Step-by-Step Guide
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold" style={{ color: 'var(--text-main)' }}>
              How to Use CareSync
            </h2>
            <p className="text-sm mt-2.5" style={{ color: 'var(--text-muted)' }}>
              Follow these four simple steps to unlock your personalized Male, Female, or Admin dashboard.
            </p>
          </ScrollSlide>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {workflowSteps.map((item, idx) => {
              const Icon = item.icon;
              return (
                <ScrollSlide
                  key={item.step}
                  direction={idx % 2 === 0 ? 'left' : 'right'}
                  delay={idx * 100}
                >
                  <div className="cs-card card-hover p-6 h-full flex flex-col justify-between">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span
                          style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-ink)' }}
                          className="px-3 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase"
                        >
                          {item.step}
                        </span>
                        <div
                          style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--accent)' }}
                          className="w-10 h-10 rounded-xl flex items-center justify-center"
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                      </div>

                      <h3 className="font-serif font-bold text-xl" style={{ color: 'var(--text-main)' }}>
                        {item.title}
                      </h3>

                      <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                        {item.desc}
                      </p>
                    </div>

                    <button
                      onClick={item.onClick}
                      className="mt-6 w-full py-2.5 px-4 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 border transition-all hover:scale-[1.02]"
                      style={{
                        backgroundColor: 'var(--bg-subtle)',
                        borderColor: 'var(--border-soft)',
                        color: 'var(--accent-ink)'
                      }}
                    >
                      <span>{item.actionLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </ScrollSlide>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 4. HEALTH BALANCE & EXPERTISE PROGRESS SECTION                        */}
      {/* ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <ScrollSlide direction="left" className="lg:col-span-6 space-y-6">
            <h2 className="text-3xl sm:text-4xl font-serif font-bold" style={{ color: 'var(--text-main)' }}>
              Built Around Real Clinical Continuity
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              Whether you are monitoring blood pressure and workouts, planning nutrition, or keeping medical prescriptions readable inside Health Book, CareSync keeps every member supported.
            </p>

            <div className="space-y-4 pt-1">
              <AnimatedProgressBar label="Daily Habit Consistency" percentage={88} delay={100} />
              <AnimatedProgressBar label="Doctor Slot Synchronization" percentage={95} delay={250} />
              <AnimatedProgressBar label="Digital Health Book Clarity" percentage={92} delay={400} />
            </div>
          </ScrollSlide>

          <ScrollSlide direction="right" delay={120} className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="cs-card p-2 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=600&q=80"
                  alt="Modern healthcare clinic consultation"
                  className="w-full h-56 object-cover rounded-[20px]"
                />
              </div>
              <div className="cs-card p-2 overflow-hidden mt-6">
                <img
                  src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=600&q=80"
                  alt="Active lifestyle fitness wellness"
                  className="w-full h-56 object-cover rounded-[20px]"
                />
              </div>
            </div>
          </ScrollSlide>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 5. READY TO BEGIN CTA BANNER (Matching Image 1 Bottom Strip)          */}
      {/* ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <ScrollSlide direction="up">
          <div
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-soft)'
            }}
            className="p-8 sm:p-12 rounded-[32px] border text-center space-y-4 shadow-sm"
          >
            <h2 className="text-2xl sm:text-4xl font-serif font-bold" style={{ color: 'var(--text-main)' }}>
              Ready to Start Your Health Journey?
            </h2>
            <p className="text-xs sm:text-sm max-w-lg mx-auto" style={{ color: 'var(--text-muted)' }}>
              {isAuthenticated
                ? `Welcome back, ${user?.name}! Open your ${user?.role === 'admin' ? 'Admin Console' : `${user?.gender || 'Personal'} Dashboard`} now.`
                : 'Create your Male, Female, or Admin account in seconds—or sign in with 1-click demo access.'}
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => handleActionClick('/register')}
                className="btn-shine cs-btn px-7 py-3 text-xs sm:text-sm font-semibold shadow-md inline-flex items-center gap-2"
              >
                <span>
                  {isAuthenticated
                    ? user?.role === 'admin'
                      ? 'Go to Admin Control'
                      : `Open ${user?.gender || ''} Dashboard`
                    : 'Create Account'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
              {!isAuthenticated && (
                <Link
                  to="/login"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-soft)',
                    color: 'var(--text-main)'
                  }}
                  className="px-6 py-3 rounded-full border text-xs sm:text-sm font-semibold hover:opacity-85 transition-opacity"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </ScrollSlide>
      </section>

      {/* ===================================================================== */}
      {/* 6. GENERAL 1-MIN HEALTH PATTERN CHECK MODAL (Gender-Neutral)          */}
      {/* ===================================================================== */}
      {quizOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm animate-fade-in">
          <div
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-soft)'
            }}
            className="w-full max-w-lg rounded-[28px] border shadow-2xl overflow-hidden"
          >
            <div
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-soft)'
              }}
              className="p-5 border-b flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                <h3 className="font-serif font-bold text-base" style={{ color: 'var(--text-main)' }}>
                  1-Min General Health Pattern Check
                </h3>
              </div>
              <button
                onClick={() => setQuizOpen(false)}
                style={{ color: 'var(--text-muted)' }}
                className="p-1.5 rounded-full hover:opacity-75"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {quizResult && selectedDrivers.length === GENERAL_PATTERN_QUESTIONS.length ? (
                <div className="text-center space-y-4 py-2">
                  <div
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-ink)' }}
                    className="w-14 h-14 mx-auto rounded-full flex items-center justify-center"
                  >
                    <Check className="w-7 h-7" />
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                      Recommended Focus Area
                    </span>
                    <h4 className="text-2xl font-serif font-bold mt-1" style={{ color: 'var(--text-main)' }}>
                      {quizResult}
                    </h4>
                    <p className="text-xs mt-2 max-w-sm mx-auto" style={{ color: 'var(--text-muted)' }}>
                      Your CareSync portal will highlight daily targets aligned with <strong>{quizResult}</strong>.
                    </p>
                  </div>
                  <div className="flex items-center justify-center gap-3 pt-2">
                    <button
                      onClick={resetQuiz}
                      style={{ borderColor: 'var(--border-soft)', color: 'var(--text-main)' }}
                      className="px-4 py-2 rounded-full border text-xs font-semibold"
                    >
                      Retake
                    </button>
                    <button
                      onClick={() => {
                        setQuizOpen(false);
                        handleActionClick('/register');
                      }}
                      className="btn-shine cs-btn px-6 py-2.5 text-xs font-semibold"
                    >
                      {isAuthenticated ? 'Open Dashboard →' : 'Create Account / Sign In →'}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between text-xs" style={{ color: 'var(--text-muted)' }}>
                    <span>Question {quizStep + 1} of {GENERAL_PATTERN_QUESTIONS.length}</span>
                    <span className="font-semibold" style={{ color: 'var(--accent)' }}>
                      {Math.round(((quizStep + 1) / GENERAL_PATTERN_QUESTIONS.length) * 100)}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        backgroundColor: 'var(--accent)',
                        width: `${((quizStep + 1) / GENERAL_PATTERN_QUESTIONS.length) * 100}%`
                      }}
                    />
                  </div>

                  <h4 className="font-serif font-bold text-lg" style={{ color: 'var(--text-main)' }}>
                    {GENERAL_PATTERN_QUESTIONS[quizStep].q}
                  </h4>

                  <div className="space-y-2.5">
                    {GENERAL_PATTERN_QUESTIONS[quizStep].options.map((opt) => (
                      <button
                        key={opt.label}
                        onClick={() => handleSelectQuizOption(opt.driver)}
                        style={{
                          backgroundColor: 'var(--bg-page)',
                          borderColor: 'var(--border-soft)',
                          color: 'var(--text-main)'
                        }}
                        className="w-full p-3.5 rounded-2xl border text-left text-xs sm:text-sm font-medium transition-all hover:translate-x-1"
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
