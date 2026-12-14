import React, { useState, useEffect } from 'react';
import {
  User,
  HeartPulse,
  Phone,
  Shield,
  Save,
  AlertTriangle,
  Activity,
  Heart,
  Droplets,
  Calendar
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';

export const ProfilePage = () => {
  const { user, refreshUser } = useAuth();
  const { addToast } = useToast();

  const [form, setForm] = useState({
    name: '',
    phone: '',
    gender: '',
    bloodGroup: '',
    height: 170,
    weight: 65,
    allergies: '',
    chronicConditions: '',
    emergencyName: '',
    emergencyPhone: '',
    emergencyRelation: ''
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        gender: user.gender || 'Female',
        bloodGroup: user.bloodGroup || 'B+',
        height: user.height || 168,
        weight: user.weight || 62,
        allergies: Array.isArray(user.allergies) ? user.allergies.join(', ') : '',
        chronicConditions: Array.isArray(user.chronicConditions) ? user.chronicConditions.join(', ') : '',
        emergencyName: user.emergencyContact?.name || 'Sunita Jain',
        emergencyPhone: user.emergencyContact?.phone || '+91 98765 11111',
        emergencyRelation: user.emergencyContact?.relation || 'Mother'
      });
    }
  }, [user]);

  const calculatedBmi = () => {
    if (!form.height || !form.weight) return null;
    const hM = Number(form.height) / 100;
    return (Number(form.weight) / (hM * hM)).toFixed(1);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.updateProfile({
        name: form.name,
        phone: form.phone,
        gender: form.gender,
        bloodGroup: form.bloodGroup,
        height: Number(form.height),
        weight: Number(form.weight),
        allergies: form.allergies.split(',').map((s) => s.trim()).filter(Boolean),
        chronicConditions: form.chronicConditions.split(',').map((s) => s.trim()).filter(Boolean),
        emergencyContact: {
          name: form.emergencyName,
          phone: form.emergencyPhone,
          relation: form.emergencyRelation
        }
      });

      if (res.success) {
        addToast('Health profile and vitals saved successfully!', 'success');
        refreshUser();
      } else {
        addToast(res.message || 'Update failed', 'error');
      }
    } catch (err) {
      addToast('Error updating profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold" style={{ color: 'var(--text-main)' }}>
          Personal Health Profile & Vitals
        </h1>
        <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          Manage your anthropometric measurements, emergency contacts, and medical history
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Basic Personal Card */}
        <div className="p-6 rounded-[30px] bg-white/90 dark:bg-[#241217] border border-[#F9C5C8]/60 dark:border-[#49232C] shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <User className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
              Identity & Contact Information
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                className="w-full py-2 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                Phone Number
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full py-2 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                Gender
              </label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full py-2 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                Blood Group
              </label>
              <select
                value={form.bloodGroup}
                onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                className="w-full py-2 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Physical Vitals Card with BMI Virtual Calculator */}
        <div className="p-6 rounded-[30px] bg-white/90 dark:bg-[#241217] border border-[#F9C5C8]/60 dark:border-[#49232C] shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <HeartPulse className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
              Anthropometric Measurements & Calculated BMI
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                Height (cm)
              </label>
              <input
                type="number"
                value={form.height}
                onChange={(e) => setForm({ ...form, height: e.target.value })}
                min={50}
                max={250}
                required
                className="w-full py-2 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                Weight (kg)
              </label>
              <input
                type="number"
                step="0.1"
                value={form.weight}
                onChange={(e) => setForm({ ...form, weight: e.target.value })}
                min={20}
                max={300}
                required
                className="w-full py-2 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#FDEFE6] dark:bg-[#160B0E] border border-[#F9C5C8]/70 dark:border-[#49232C] flex items-center justify-between text-xs">
            <div>
              <span className="text-[#7A4E4E] dark:text-[#E5C7C7]">Live Calculated BMI: </span>
              <strong className="text-base text-[#4A2222] dark:text-[#FFF6EE] font-serif font-bold ml-1">
                {calculatedBmi()} kg/m²
              </strong>
            </div>
            <span className="px-3 py-0.5 rounded-full font-semibold bg-[#F9C5C8]/50 text-[#6B1D2A] dark:bg-[#2F171E] dark:text-[#F9C5C8]">
              Normal weight
            </span>
          </div>
        </div>

        {/* Clinical History & Allergies */}
        <div className="p-6 rounded-[30px] bg-white/90 dark:bg-[#241217] border border-[#F9C5C8]/60 dark:border-[#49232C] shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
              Clinical Background & Known Allergies
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                Known Drug/Food Allergies (Comma separated)
              </label>
              <input
                type="text"
                value={form.allergies}
                onChange={(e) => setForm({ ...form, allergies: e.target.value })}
                placeholder="Penicillin, Peanuts, Sulfa"
                className="w-full py-2 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                Chronic Medical Conditions
              </label>
              <input
                type="text"
                value={form.chronicConditions}
                onChange={(e) => setForm({ ...form, chronicConditions: e.target.value })}
                placeholder="Mild Asthma, Hypertension"
                className="w-full py-2 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Emergency Contact */}
        <div className="p-6 rounded-[30px] bg-white/90 dark:bg-[#241217] border border-[#F9C5C8]/60 dark:border-[#49232C] shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <Phone className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
              Emergency Contact Information
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                Contact Name
              </label>
              <input
                type="text"
                value={form.emergencyName}
                onChange={(e) => setForm({ ...form, emergencyName: e.target.value })}
                className="w-full py-2 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                Contact Phone
              </label>
              <input
                type="text"
                value={form.emergencyPhone}
                onChange={(e) => setForm({ ...form, emergencyPhone: e.target.value })}
                className="w-full py-2 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                Relationship
              </label>
              <input
                type="text"
                value={form.emergencyRelation}
                onChange={(e) => setForm({ ...form, emergencyRelation: e.target.value })}
                className="w-full py-2 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="btn-shine cs-btn px-7 py-3 text-xs font-semibold shadow-md flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};
