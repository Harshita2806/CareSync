import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Phone, ArrowRight, Heart, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Logo } from '../components/common/Logo';

export const RegisterPage = () => {
  // accountType: 'female' | 'male' | 'admin'
  const [accountType, setAccountType] = useState('female');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    bloodGroup: 'B+',
    height: 168,
    weight: 62
  });
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const calculatedBmi = () => {
    if (!formData.height || !formData.weight) return null;
    const hMeters = Number(formData.height) / 100;
    return (Number(formData.weight) / (hMeters * hMeters)).toFixed(1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const payload = {
      ...formData,
      role: accountType === 'admin' ? 'admin' : 'patient',
      gender: accountType === 'female' ? 'Female' : accountType === 'male' ? 'Male' : 'Other',
      height: Number(formData.height),
      weight: Number(formData.weight)
    };

    const res = await register(payload);
    setSubmitting(false);
    if (res.success) {
      if (accountType === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    }
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center px-4 py-12 transition-colors">
      <div className="w-full max-w-xl animate-fade-in">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Logo size="lg" />
          </div>
          <h2 className="text-2xl font-serif font-bold" style={{ color: 'var(--text-main)' }}>
            Create Your CareSync Account
          </h2>
          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
            Choose your portal type (Female, Male, or Admin) to tailor your CareSync experience
          </p>
        </div>

        <div className="cs-card p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Account Type Selection: Female / Male / Admin */}
            <div>
              <label
                className="block text-xs font-semibold uppercase tracking-wider mb-2"
                style={{ color: 'var(--text-muted)' }}
              >
                Select Account Portal
              </label>
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setAccountType('female');
                    setFormData((p) => ({ ...p, height: 165, weight: 60 }));
                  }}
                  className={`p-3.5 rounded-2xl border text-center transition-all ${
                    accountType === 'female'
                      ? 'bg-[#FBF6F4] border-[#D48C93] ring-2 ring-[#D48C93]/40 dark:bg-[#2E1A20]'
                      : 'border-[var(--border-soft)] opacity-75 hover:opacity-100'
                  }`}
                >
                  <Heart className="w-5 h-5 mx-auto text-[#D48C93] mb-1" />
                  <div className="text-xs font-bold" style={{ color: 'var(--text-main)' }}>Female</div>
                  <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Pink Care Portal</div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAccountType('male');
                    setFormData((p) => ({ ...p, height: 176, weight: 74 }));
                  }}
                  className={`p-3.5 rounded-2xl border text-center transition-all ${
                    accountType === 'male'
                      ? 'bg-[#F3F7FB] border-[#326799] ring-2 ring-[#326799]/40 dark:bg-[#1A2C40]'
                      : 'border-[var(--border-soft)] opacity-75 hover:opacity-100'
                  }`}
                >
                  <User className="w-5 h-5 mx-auto text-[#326799] dark:text-[#63A0D8] mb-1" />
                  <div className="text-xs font-bold" style={{ color: 'var(--text-main)' }}>Male</div>
                  <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Blue Vitality Portal</div>
                </button>

                <button
                  type="button"
                  onClick={() => setAccountType('admin')}
                  style={{
                    backgroundColor: accountType === 'admin' ? 'var(--accent-soft)' : 'transparent',
                    borderColor: accountType === 'admin' ? 'var(--accent)' : 'var(--border-soft)'
                  }}
                  className={`p-3.5 rounded-2xl border text-center transition-all ${
                    accountType === 'admin' ? 'ring-2 ring-[var(--accent)]/30' : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  <ShieldCheck className="w-5 h-5 mx-auto mb-1" style={{ color: 'var(--accent)' }} />
                  <div className="text-xs font-bold" style={{ color: 'var(--text-main)' }}>Admin</div>
                  <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Doctors & Slots</div>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-muted)' }}>
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3.5 top-3" style={{ color: 'var(--accent)' }} />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder={accountType === 'male' ? 'Aarav Mehta' : accountType === 'admin' ? 'Clinic Admin' : 'Harshita Jain'}
                    required
                    className="cs-input w-full pl-10 pr-4 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-muted)' }}>
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-3" style={{ color: 'var(--accent)' }} />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="user@caresync.com"
                    required
                    className="cs-input w-full pl-10 pr-4 py-2 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-muted)' }}>
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-3" style={{ color: 'var(--accent)' }} />
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="At least 6 chars"
                    required
                    minLength={6}
                    className="cs-input w-full pl-10 pr-4 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-muted)' }}>
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3.5 top-3" style={{ color: 'var(--accent)' }} />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+91 98765 43210"
                    className="cs-input w-full pl-10 pr-4 py-2 text-sm"
                  />
                </div>
              </div>
            </div>

            {accountType !== 'admin' && (
              <div className="pt-3 border-t" style={{ borderColor: 'var(--border-soft)' }}>
                <span className="block text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>
                  Health Profile Baseline
                </span>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium mb-1" style={{ color: 'var(--text-muted)' }}>
                      Blood Group
                    </label>
                    <select
                      name="bloodGroup"
                      value={formData.bloodGroup}
                      onChange={handleChange}
                      className="cs-input w-full py-2 px-2.5 text-xs"
                    >
                      {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium mb-1" style={{ color: 'var(--text-muted)' }}>
                      Height (cm)
                    </label>
                    <input
                      type="number"
                      name="height"
                      value={formData.height}
                      onChange={handleChange}
                      min={50}
                      max={250}
                      className="cs-input w-full py-2 px-2.5 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium mb-1" style={{ color: 'var(--text-muted)' }}>
                      Weight (kg)
                    </label>
                    <input
                      type="number"
                      name="weight"
                      value={formData.weight}
                      onChange={handleChange}
                      min={20}
                      max={300}
                      step="0.5"
                      className="cs-input w-full py-2 px-2.5 text-xs"
                    />
                  </div>
                </div>

                <div
                  style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-soft)' }}
                  className="mt-3 flex items-center justify-between p-3 rounded-xl border text-xs"
                >
                  <span style={{ color: 'var(--text-muted)' }}>Live Calculated BMI:</span>
                  <span className="font-bold" style={{ color: 'var(--text-main)' }}>
                    {calculatedBmi()} kg/m²
                  </span>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-shine cs-btn w-full py-3.5 text-sm font-semibold shadow-md disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
            >
              {submitting ? (
                <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>
                    Create {accountType === 'admin' ? 'Admin' : accountType === 'male' ? 'Male' : 'Female'} Account
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-xs mt-6" style={{ color: 'var(--text-muted)' }}>
          Already registered?{' '}
          <Link to="/login" className="font-semibold hover:underline" style={{ color: 'var(--accent)' }}>
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
};
