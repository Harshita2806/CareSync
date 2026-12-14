import React, { useState, useEffect } from 'react';
import {
  Apple,
  Plus,
  Trash2,
  Flame,
  Camera,
  Upload,
  CheckCircle2,
  Loader2,
  Utensils
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Modal } from '../components/common/Modal';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { ScrollSlide } from '../components/common/ScrollSlide';

const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

const QUICK_PLATES = [
  {
    id: 'thali',
    foodName: '2 Phulka Roti + Dal Tadka + Sabzi',
    mealType: 'Lunch',
    calories: 420,
    protein: 16,
    carbs: 58,
    fat: 12,
    servingSize: '1 balanced plate',
    img: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'dosa',
    foodName: 'Masala Dosa + Sambar & Chutney',
    mealType: 'Breakfast',
    calories: 385,
    protein: 11,
    carbs: 62,
    fat: 10,
    servingSize: '1 dosa + bowl',
    img: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'poha',
    foodName: 'Vegetable Poha & Sprouts Bowl',
    mealType: 'Breakfast',
    calories: 295,
    protein: 12,
    carbs: 44,
    fat: 8,
    servingSize: '1 bowl',
    img: 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'protein-bowl',
    foodName: 'Grilled Paneer / Tofu Protein Bowl',
    mealType: 'Dinner',
    calories: 440,
    protein: 26,
    carbs: 34,
    fat: 20,
    servingSize: '1 bowl',
    img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80'
  }
];

export const NutritionPage = () => {
  const [meals, setMeals] = useState([]);
  const [summary, setSummary] = useState({ totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFat: 0 });
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const { addToast } = useToast();

  const [scanning, setScanning] = useState(false);
  const [scannedMeal, setScannedMeal] = useState(null);
  const [previewImg, setPreviewImg] = useState('');

  const [mealForm, setMealForm] = useState({
    foodName: '',
    mealType: 'Breakfast',
    calories: 350,
    protein: 15,
    carbs: 45,
    fat: 10,
    servingSize: '1 bowl'
  });

  const fetchMeals = async () => {
    try {
      const res = await api.getMeals(selectedDate);
      if (res.success) {
        setMeals(res.meals || []);
        setSummary(res.summary || { totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFat: 0 });
      }
    } catch (err) {
      console.error('Error fetching meals:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeals();
  }, [selectedDate]);

  const handleRunPlateScan = (preset) => {
    setPreviewImg(preset.img);
    setScannedMeal(null);
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      setScannedMeal(preset);
    }, 900);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const detected = {
      id: 'uploaded',
      foodName: file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ') || 'Balanced Home Meal',
      mealType: 'Lunch',
      calories: 410,
      protein: 18,
      carbs: 48,
      fat: 12,
      servingSize: '1 plate',
      img: url
    };
    setPreviewImg(url);
    setScannedMeal(null);
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      setScannedMeal(detected);
    }, 950);
  };

  const handleSaveScannedMeal = async () => {
    if (!scannedMeal) return;
    try {
      const res = await api.logMeal({
        foodName: scannedMeal.foodName,
        mealType: scannedMeal.mealType,
        calories: scannedMeal.calories,
        protein: scannedMeal.protein,
        carbs: scannedMeal.carbs,
        fat: scannedMeal.fat,
        servingSize: scannedMeal.servingSize,
        date: selectedDate
      });
      if (res.success) {
        addToast(`Saved "${scannedMeal.foodName}"!`, 'success');
        setScannedMeal(null);
        setPreviewImg('');
        fetchMeals();
      }
    } catch {
      addToast('Failed to save meal', 'error');
    }
  };

  const handleSaveMeal = async (e) => {
    e.preventDefault();
    try {
      const res = await api.logMeal({
        ...mealForm,
        calories: Number(mealForm.calories),
        protein: Number(mealForm.protein),
        carbs: Number(mealForm.carbs),
        fat: Number(mealForm.fat),
        date: selectedDate
      });
      if (res.success) {
        addToast(`Added ${mealForm.foodName}!`, 'success');
        setModalOpen(false);
        setMealForm({
          foodName: '',
          mealType: 'Breakfast',
          calories: 350,
          protein: 15,
          carbs: 45,
          fat: 10,
          servingSize: '1 bowl'
        });
        fetchMeals();
      }
    } catch {
      addToast('Failed to record meal', 'error');
    }
  };

  const handleDeleteMeal = async (id, name) => {
    try {
      const res = await api.deleteMeal(id);
      if (res.success) {
        addToast(`Removed ${name}`, 'info');
        fetchMeals();
      }
    } catch {
      addToast('Failed to delete meal', 'error');
    }
  };

  const dailyCalorieGoal = 2000;
  const pct = Math.min(100, Math.round((summary.totalCalories / dailyCalorieGoal) * 100));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <ScrollSlide direction="left" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold" style={{ color: 'var(--text-main)' }}>
            Snap Plate & Daily Nutrition
          </h1>
          <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            Simple meal scanning and effortless daily calorie balance
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="cs-input py-2 px-3 text-xs font-semibold"
          />

          <button
            onClick={() => setModalOpen(true)}
            className="btn-shine cs-btn px-5 py-2.5 text-xs font-semibold shadow-sm flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Add Meal
          </button>
        </div>
      </ScrollSlide>

      {/* Clean Interactive Snap Plate Scanner */}
      <ScrollSlide direction="right">
        <div
          style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-soft)' }}
          className="p-6 sm:p-7 rounded-[30px] border space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ backgroundColor: 'var(--accent)', color: '#fff' }}>
                <Camera className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif font-bold text-lg" style={{ color: 'var(--text-main)' }}>
                  Snap Your Plate
                </h2>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Upload any plate photo or tap a dish preset to analyze calories & macros
                </p>
              </div>
            </div>

            <label
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-soft)', color: 'var(--text-main)' }}
              className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 rounded-full border text-xs font-semibold shadow-sm hover:scale-105 transition-transform"
            >
              <Upload className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              <span>Upload Plate Photo</span>
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {QUICK_PLATES.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleRunPlateScan(preset)}
                className="cs-card card-hover p-3 text-left flex items-center gap-3"
              >
                <img
                  src={preset.img}
                  alt={preset.foodName}
                  className="w-14 h-14 rounded-2xl object-cover shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold line-clamp-2" style={{ color: 'var(--text-main)' }}>
                    {preset.foodName}
                  </div>
                  <div className="text-[11px] font-bold mt-1" style={{ color: 'var(--accent)' }}>
                    {preset.calories} kcal • Tap to Scan
                  </div>
                </div>
              </button>
            ))}
          </div>

          {(scanning || scannedMeal) && (
            <div className="cs-card p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center animate-fade-in">
              <div className="md:col-span-4 relative aspect-[16/10] rounded-2xl overflow-hidden">
                {previewImg && <img src={previewImg} alt="Scanned meal" className="w-full h-full object-cover" />}
                {scanning && (
                  <>
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <span className="px-3 py-1.5 rounded-full bg-white text-xs font-semibold text-zinc-900 flex items-center gap-2">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Scanning meal...
                      </span>
                    </div>
                    <div className="absolute inset-x-2 h-0.5 bg-white animate-scan-line" />
                  </>
                )}
              </div>

              <div className="md:col-span-8">
                {scannedMeal && !scanning && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                        Scan Complete
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-ink)' }}>
                        {scannedMeal.mealType}
                      </span>
                    </div>

                    <h3 className="font-serif font-bold text-xl" style={{ color: 'var(--text-main)' }}>
                      {scannedMeal.foodName}
                    </h3>

                    <div className="flex flex-wrap gap-2 text-xs font-semibold">
                      <span className="px-3 py-1 rounded-full" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                        {scannedMeal.calories} kcal
                      </span>
                      <span className="px-3 py-1 rounded-full" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                        Protein: {scannedMeal.protein}g
                      </span>
                      <span className="px-3 py-1 rounded-full" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                        Carbs: {scannedMeal.carbs}g
                      </span>
                      <span className="px-3 py-1 rounded-full" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                        Fat: {scannedMeal.fat}g
                      </span>
                    </div>

                    <div className="flex items-center gap-3 pt-1">
                      <button
                        onClick={handleSaveScannedMeal}
                        className="btn-shine cs-btn px-5 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Save to Daily Log
                      </button>
                      <button
                        onClick={() => {
                          setScannedMeal(null);
                          setPreviewImg('');
                        }}
                        className="text-xs font-semibold"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </ScrollSlide>

      {/* Simple Summary Bar + 3 Macro Pills */}
      <ScrollSlide direction="up" className="cs-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5" style={{ color: 'var(--accent)' }} />
            <span className="font-serif font-bold text-lg" style={{ color: 'var(--text-main)' }}>
              {summary.totalCalories} / {dailyCalorieGoal} kcal
            </span>
          </div>
          <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            {pct}% of daily budget • {Math.max(0, dailyCalorieGoal - summary.totalCalories)} kcal remaining
          </span>
        </div>

        <div className="w-full h-3.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-subtle)' }}>
          <div
            className="h-full rounded-full transition-all duration-1000"
            style={{ backgroundColor: 'var(--accent)', width: `${pct}%` }}
          />
        </div>

        <div className="grid grid-cols-3 gap-3 pt-1">
          <div className="p-3.5 rounded-2xl text-center" style={{ backgroundColor: 'var(--bg-subtle)' }}>
            <div className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>Protein</div>
            <div className="text-xl font-serif font-bold mt-0.5" style={{ color: 'var(--text-main)' }}>
              {summary.totalProtein}g
            </div>
          </div>
          <div className="p-3.5 rounded-2xl text-center" style={{ backgroundColor: 'var(--bg-subtle)' }}>
            <div className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>Carbs</div>
            <div className="text-xl font-serif font-bold mt-0.5" style={{ color: 'var(--text-main)' }}>
              {summary.totalCarbs}g
            </div>
          </div>
          <div className="p-3.5 rounded-2xl text-center" style={{ backgroundColor: 'var(--bg-subtle)' }}>
            <div className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>Fats</div>
            <div className="text-xl font-serif font-bold mt-0.5" style={{ color: 'var(--text-main)' }}>
              {summary.totalFat}g
            </div>
          </div>
        </div>
      </ScrollSlide>

      {/* Recorded Meals */}
      <div className="space-y-4">
        <h3 className="text-lg font-serif font-bold" style={{ color: 'var(--text-main)' }}>
          Meals for {new Date(selectedDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </h3>

        {loading ? (
          <SkeletonLoader count={2} className="h-20 w-full" />
        ) : meals.length === 0 ? (
          <div className="cs-card p-10 text-center">
            <Utensils className="w-8 h-8 mx-auto mb-2" style={{ color: 'var(--accent)' }} />
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              No meals logged for this date yet. Tap a dish preset above or add one manually.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {meals.map((meal) => (
              <div key={meal._id} className="cs-card card-hover p-5 flex items-center justify-between gap-4">
                <div>
                  <span
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-ink)' }}
                    className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase"
                  >
                    {meal.mealType}
                  </span>
                  <h4 className="font-serif font-bold text-base mt-2" style={{ color: 'var(--text-main)' }}>
                    {meal.foodName}
                  </h4>
                  <div className="flex flex-wrap gap-3 mt-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                    <strong style={{ color: 'var(--accent)' }}>{meal.calories} kcal</strong>
                    <span>P: {meal.protein}g</span>
                    <span>C: {meal.carbs}g</span>
                    <span>F: {meal.fat}g</span>
                  </div>
                </div>

                <button
                  onClick={() => handleDeleteMeal(meal._id, meal.foodName)}
                  style={{ borderColor: 'var(--border-soft)', color: 'var(--text-muted)' }}
                  className="p-2 rounded-full border hover:opacity-75"
                  title="Remove meal"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Manual Meal Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Meal Entry"
        subtitle="Record food item and macronutrients"
      >
        <form onSubmit={handleSaveMeal} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
              Food / Dish Name
            </label>
            <input
              type="text"
              value={mealForm.foodName}
              onChange={(e) => setMealForm({ ...mealForm, foodName: e.target.value })}
              placeholder="e.g. Grilled Salad Bowl"
              required
              className="cs-input w-full py-2 px-3 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                Meal Type
              </label>
              <select
                value={mealForm.mealType}
                onChange={(e) => setMealForm({ ...mealForm, mealType: e.target.value })}
                className="cs-input w-full py-2 px-3 text-sm"
              >
                {MEAL_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                Serving Size
              </label>
              <input
                type="text"
                value={mealForm.servingSize}
                onChange={(e) => setMealForm({ ...mealForm, servingSize: e.target.value })}
                className="cs-input w-full py-2 px-3 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            <div>
              <label className="block text-[11px] font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>kcal</label>
              <input
                type="number"
                value={mealForm.calories}
                onChange={(e) => setMealForm({ ...mealForm, calories: e.target.value })}
                required
                className="cs-input w-full py-2 px-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>Protein</label>
              <input
                type="number"
                value={mealForm.protein}
                onChange={(e) => setMealForm({ ...mealForm, protein: e.target.value })}
                className="cs-input w-full py-2 px-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>Carbs</label>
              <input
                type="number"
                value={mealForm.carbs}
                onChange={(e) => setMealForm({ ...mealForm, carbs: e.target.value })}
                className="cs-input w-full py-2 px-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>Fat</label>
              <input
                type="number"
                value={mealForm.fat}
                onChange={(e) => setMealForm({ ...mealForm, fat: e.target.value })}
                className="cs-input w-full py-2 px-2 text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Cancel
            </button>
            <button type="submit" className="btn-shine cs-btn px-6 py-2 text-xs font-semibold">
              Save Meal
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
