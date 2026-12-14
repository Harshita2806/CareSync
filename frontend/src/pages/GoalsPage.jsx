import React, { useState, useEffect } from 'react';
import {
  Target,
  Plus,
  Trash2,
  Droplets,
  Footprints,
  Moon,
  HeartPulse,
  Dumbbell,
  Clock,
  CheckCircle2,
  Award,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Modal } from '../components/common/Modal';
import { SkeletonLoader } from '../components/common/SkeletonLoader';

const CATEGORIES = [
  { id: 'water', label: 'Hydration', unit: 'liters', icon: Droplets, defaultStep: 0.25 },
  { id: 'steps', label: 'Steps & Walking', unit: 'steps', icon: Footprints, defaultStep: 500 },
  { id: 'sleep', label: 'Sleep Target', unit: 'hours', icon: Moon, defaultStep: 0.5 },
  { id: 'weight', label: 'Weight Management', unit: 'kg', icon: HeartPulse, defaultStep: 0.2 },
  { id: 'workout', label: 'Fitness & Workout', unit: 'minutes', icon: Dumbbell, defaultStep: 10 }
];

export const GoalsPage = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const { addToast } = useToast();

  const [newGoal, setNewGoal] = useState({
    title: '',
    category: 'water',
    targetValue: 3.0,
    currentValue: 0,
    unit: 'liters',
    deadline: '',
    reminderTime: '09:00 AM'
  });

  const fetchGoals = async () => {
    try {
      const res = await api.getGoals();
      if (res.success) {
        setGoals(res.goals || []);
      }
    } catch (err) {
      console.error('Error fetching goals:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const handleIncrement = async (goal, incrementBy) => {
    try {
      const res = await api.updateGoalProgress(goal._id, { incrementBy });
      if (res.success) {
        if (res.goal.status === 'completed' || res.goal.progressPercentage >= 100) {
          confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
          addToast(`Goal Completed: ${goal.title}! Congratulations! 🎉`, 'success');
        } else {
          addToast(`Updated progress on ${goal.title}`, 'info');
        }
        fetchGoals();
      }
    } catch (err) {
      addToast('Failed to update progress', 'error');
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete goal "${title}"?`)) return;
    try {
      const res = await api.deleteGoal(id);
      if (res.success) {
        addToast('Goal removed', 'info');
        fetchGoals();
      }
    } catch (err) {
      addToast('Failed to delete goal', 'error');
    }
  };

  const handleCreateGoal = async (e) => {
    e.preventDefault();
    try {
      const catObj = CATEGORIES.find((c) => c.id === newGoal.category);
      const res = await api.createGoal({
        ...newGoal,
        targetValue: Number(newGoal.targetValue),
        currentValue: Number(newGoal.currentValue) || 0,
        unit: catObj ? catObj.unit : newGoal.unit
      });

      if (res.success) {
        addToast('New health target established!', 'success');
        setModalOpen(false);
        setNewGoal({
          title: '',
          category: 'water',
          targetValue: 3.0,
          currentValue: 0,
          unit: 'liters',
          deadline: '',
          reminderTime: '09:00 AM'
        });
        fetchGoals();
      }
    } catch (err) {
      addToast('Failed to create goal', 'error');
    }
  };

  const getCategoryMeta = (catId) => {
    return CATEGORIES.find((c) => c.id === catId) || CATEGORIES[0];
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold" style={{ color: 'var(--text-main)' }}>
            Personal Health Goals
          </h1>
          <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            Track daily targets, celebrate milestones, and build steady wellness habits
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="btn-shine cs-btn px-5 py-2.5 text-xs font-semibold shadow-sm flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Set New Target
        </button>
      </div>

      {/* Goals Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <SkeletonLoader count={3} className="h-44 w-full" />
        </div>
      ) : goals.length === 0 ? (
        <div className="p-12 text-center rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50">
          <Target className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
          <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">No active goals</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Create a daily target for hydration, steps, or sleep to start tracking progress.
          </p>
          <button
            onClick={() => setModalOpen(true)}
            className="mt-4 px-4 py-2 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-xs font-semibold hover:bg-zinc-800 dark:hover:bg-zinc-100"
          >
            Create Your First Goal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.map((goal) => {
            const meta = getCategoryMeta(goal.category);
            const Icon = meta.icon;
            const isCompleted = goal.status === 'completed' || (goal.progressPercentage || 0) >= 100;

            return (
              <div
                key={goal._id}
                style={{
                  backgroundColor: isCompleted ? 'var(--bg-subtle)' : 'var(--bg-surface)',
                  borderColor: isCompleted ? 'var(--accent)' : 'var(--border-soft)'
                }}
                className="cs-card card-hover p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div className="p-3 rounded-2xl" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-ink)' }}>
                      <Icon className="w-5 h-5" />
                    </div>

                    <div className="flex items-center gap-1.5">
                      {isCompleted ? (
                        <span
                          style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-ink)' }}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Completed
                        </span>
                      ) : (
                        <span
                          style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--accent-ink)' }}
                          className="px-2.5 py-1 rounded-full text-[10px] font-bold"
                        >
                          {goal.progressPercentage || 0}%
                        </span>
                      )}

                      <button
                        onClick={() => handleDelete(goal._id, goal.title)}
                        style={{ color: 'var(--text-muted)' }}
                        className="p-1 rounded-lg hover:opacity-75"
                        title="Delete Goal"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <h3 className="font-serif font-bold text-base mt-4" style={{ color: 'var(--text-main)' }}>
                    {goal.title}
                  </h3>

                  <div className="mt-2 text-xs flex items-center justify-between" style={{ color: 'var(--text-muted)' }}>
                    <span>Current: <strong style={{ color: 'var(--text-main)' }}>{goal.currentValue}</strong> {goal.unit}</span>
                    <span>Target: {goal.targetValue} {goal.unit}</span>
                  </div>

                  <div className="mt-2.5 w-full h-3 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ backgroundColor: 'var(--accent)', width: `${Math.min(100, goal.progressPercentage || 0)}%` }}
                    />
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t flex items-center justify-between" style={{ borderColor: 'var(--border-soft)' }}>
                  <div className="text-[11px] flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                    <Clock className="w-3 h-3" />
                    <span>{goal.reminderTime || '09:00 AM'}</span>
                  </div>

                  {!isCompleted && (
                    <button
                      onClick={() => handleIncrement(goal, meta.defaultStep)}
                      className="btn-shine cs-btn px-3.5 py-1.5 text-xs font-semibold shadow-sm"
                    >
                      + Add {meta.defaultStep} {goal.unit}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Establish Health Milestone Target"
        subtitle="Set personalized daily targets to build lifelong wellness habits"
      >
        <form onSubmit={handleCreateGoal} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
              Goal Title
            </label>
            <input
              type="text"
              value={newGoal.title}
              onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
              placeholder="e.g. Daily Hydration Champion (3 Liters)"
              required
              className="w-full py-2 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                Category
              </label>
              <select
                value={newGoal.category}
                onChange={(e) => {
                  const cat = e.target.value;
                  const m = getCategoryMeta(cat);
                  setNewGoal({ ...newGoal, category: cat, unit: m.unit });
                }}
                className="w-full py-2 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                Target Value
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={newGoal.targetValue}
                onChange={(e) => setNewGoal({ ...newGoal, targetValue: e.target.value })}
                required
                className="w-full py-2 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                Current Progress Value
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={newGoal.currentValue}
                onChange={(e) => setNewGoal({ ...newGoal, currentValue: e.target.value })}
                className="w-full py-2 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                Reminder Time
              </label>
              <input
                type="text"
                value={newGoal.reminderTime}
                onChange={(e) => setNewGoal({ ...newGoal, reminderTime: e.target.value })}
                placeholder="09:00 AM"
                className="w-full py-2 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-600 dark:text-zinc-400"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-xs font-semibold hover:bg-zinc-800 dark:hover:bg-zinc-100 shadow-sm"
            >
              Establish Target
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
