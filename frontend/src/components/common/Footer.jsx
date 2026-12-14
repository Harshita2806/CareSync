import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Clock, PhoneCall, Mail } from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '../../context/AuthContext';

export const Footer = () => {
  const { isAuthenticated, user } = useAuth();
  const isAdmin = user?.role === 'admin';

  return (
    <footer
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-soft)'
      }}
      className="w-full border-t mt-20 transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: Brand & Mission */}
          <div className="space-y-4">
            <Logo showBadge />
            <p className="text-xs leading-relaxed max-w-xs" style={{ color: 'var(--text-muted)' }}>
              A unified personal healthcare ecosystem designed for everyday clarity—connecting daily vitals, meal balance, preventive care, and specialist scheduling.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-semibold" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-ink)' }}>
              <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: 'var(--accent)' }} />
              All Healthcare Services Active
            </div>
          </div>

          {/* Column 2: Portals */}
          <div className="space-y-3">
            <h4 className="font-serif font-bold text-base" style={{ color: 'var(--text-main)' }}>
              Care Portals
            </h4>
            <ul className="space-y-2.5 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              <li>
                <Link to={isAuthenticated ? (isAdmin ? '/admin' : '/dashboard') : '/login'} className="hover:underline">
                  Patient Health Portal
                </Link>
              </li>
              <li>
                <Link to={isAuthenticated ? '/vitality' : '/login'} className="hover:underline">
                  Male Vitality & Heart Lab
                </Link>
              </li>
              <li>
                <Link to={isAuthenticated ? '/cycle' : '/login'} className="hover:underline">
                  Female Cycle Care & Tracker
                </Link>
              </li>
              <li>
                <Link to={isAdmin ? '/admin' : '/register'} className="hover:underline">
                  Admin Scheduling Console
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Core Features */}
          <div className="space-y-3">
            <h4 className="font-serif font-bold text-base" style={{ color: 'var(--text-main)' }}>
              Health Modules
            </h4>
            <ul className="space-y-2.5 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              <li>
                <Link to="/vitals" className="hover:underline">
                  Daily Vitals & CSV Export
                </Link>
              </li>
              <li>
                <Link to="/nutrition" className="hover:underline">
                  Snap Plate Meal Analyzer
                </Link>
              </li>
              <li>
                <Link to="/records" className="hover:underline">
                  Health Book & Rx AI Reader
                </Link>
              </li>
              <li>
                <Link to="/appointments" className="hover:underline">
                  Specialist Doctors & Slots
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Clinic & Support Hours */}
          <div className="space-y-3">
            <h4 className="font-serif font-bold text-base" style={{ color: 'var(--text-main)' }}>
              Support & Hours
            </h4>
            <div className="space-y-2.5 text-xs" style={{ color: 'var(--text-muted)' }}>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
                <span>Consultations: Mon–Sat, 9 AM – 6 PM</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
                <span>24/7 Encrypted Health Book Vault</span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
                <span>+91 1800-202-CARE</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
                <span>care@caresync.health</span>
              </div>
            </div>
          </div>
        </div>

        <div
          style={{ borderColor: 'var(--border-soft)', color: 'var(--text-muted)' }}
          className="mt-12 pt-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs"
        >
          <span>© {new Date().getFullYear()} CareSync Personal Health OS. All rights reserved.</span>
          <div className="flex items-center gap-6">
            <Link to="/" className="hover:underline">Overview</Link>
            <Link to="/register" className="hover:underline">Create Account</Link>
            <Link to="/login" className="hover:underline">Sign In</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
