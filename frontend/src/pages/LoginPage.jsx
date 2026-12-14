import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowRight, User, ShieldCheck, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Logo } from '../components/common/Logo';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const routeAfterLogin = (loggedUser) => {
    if (loggedUser?.role === 'admin') {
      navigate('/admin');
    } else {
      navigate('/dashboard');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;
    setSubmitting(true);
    const res = await login(email, password);
    setSubmitting(false);
    if (res.success) {
      routeAfterLogin(res.user);
    }
  };

  const handleQuickDemo = async (demoEmail) => {
    setEmail(demoEmail);
    setPassword('password123');
    setSubmitting(true);
    const res = await login(demoEmail, 'password123');
    setSubmitting(false);
    if (res.success) {
      routeAfterLogin(res.user);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 transition-colors">
      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Logo size="lg" />
          </div>
          <h2 className="text-2xl font-serif font-bold" style={{ color: 'var(--text-main)' }}>
            Sign In to CareSync
          </h2>
          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
            Access your personalized Female, Male, or Admin CareSync portal
          </p>
        </div>

        <div className="cs-card p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
                style={{ color: 'var(--text-muted)' }}
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-3.5" style={{ color: 'var(--accent)' }} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@caresync.com"
                  required
                  className="cs-input w-full pl-10 pr-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  className="block text-xs font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Password
                </label>
                <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Demo: password123
                </span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-3.5" style={{ color: 'var(--accent)' }} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="cs-input w-full pl-10 pr-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-shine cs-btn w-full py-3 text-sm font-semibold shadow-md disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
            >
              {submitting ? (
                <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* 3-Portal 1-Click Access: Female, Male, Admin */}
          <div className="mt-6 pt-6 border-t" style={{ borderColor: 'var(--border-soft)' }}>
            <span
              className="block text-[11px] font-semibold uppercase tracking-wider text-center mb-3"
              style={{ color: 'var(--text-muted)' }}
            >
              One-Click Portal Access
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => handleQuickDemo('patient@caresync.com')}
                className="p-3 rounded-2xl border text-left transition-all hover:-translate-y-0.5 bg-[#FBF6F4] border-[#EED5D6] dark:bg-[#2E1A20] dark:border-[#472930]"
              >
                <Heart className="w-4 h-4 text-[#D48C93] mb-1" />
                <div className="text-xs font-bold text-[#4A2C2E] dark:text-[#FBF3F3]">Female</div>
                <div className="text-[10px] text-[#7F5A5D] dark:text-[#D6B6B9]">Harshita</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemo('male@caresync.com')}
                className="p-3 rounded-2xl border text-left transition-all hover:-translate-y-0.5 bg-[#F3F7FB] border-[#D2E0EE] dark:bg-[#1A2C40] dark:border-[#263E59]"
              >
                <User className="w-4 h-4 text-[#326799] dark:text-[#63A0D8] mb-1" />
                <div className="text-xs font-bold text-[#16283A] dark:text-[#F0F6FC]">Male</div>
                <div className="text-[10px] text-[#526A82] dark:text-[#A6BDD4]">Aarav</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemo('admin@caresync.com')}
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-soft)'
                }}
                className="p-3 rounded-2xl border text-left transition-all hover:-translate-y-0.5"
              >
                <ShieldCheck className="w-4 h-4 mb-1" style={{ color: 'var(--accent)' }} />
                <div className="text-xs font-bold" style={{ color: 'var(--text-main)' }}>Admin</div>
                <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Control</div>
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-xs mt-6" style={{ color: 'var(--text-muted)' }}>
          Don't have an account yet?{' '}
          <Link to="/register" className="font-semibold hover:underline" style={{ color: 'var(--accent)' }}>
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};
