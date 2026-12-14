import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';

// Pages
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { WellnessPage } from './pages/WellnessPage';
import { RecordsPage } from './pages/RecordsPage';
import { AppointmentsPage } from './pages/AppointmentsPage';
import { NutritionPage } from './pages/NutritionPage';
import { GoalsPage } from './pages/GoalsPage';
import { ProfilePage } from './pages/ProfilePage';
import { CycleTrackerPage } from './pages/CycleTrackerPage';
import { MaleVitalityPage } from './pages/MaleVitalityPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div
          style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }}
          className="w-8 h-8 border-2 rounded-full animate-spin"
        />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Sets data-portal="neutral" | "female" | "male" dynamically
const PortalThemeManager = () => {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const isPublicOrAdmin =
      location.pathname === '/' ||
      location.pathname === '/login' ||
      location.pathname === '/register' ||
      location.pathname === '/admin' ||
      !isAuthenticated ||
      user?.role === 'admin';

    let portal = 'neutral';
    if (!isPublicOrAdmin) {
      portal = user?.gender === 'Female' ? 'female' : user?.gender === 'Male' ? 'male' : 'neutral';
    }
    document.documentElement.setAttribute('data-portal', portal);
  }, [location.pathname, isAuthenticated, user]);

  return null;
};

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <Router>
            <PortalThemeManager />
            <div
              style={{ backgroundColor: 'var(--bg-page)', color: 'var(--text-main)' }}
              className="min-h-screen flex flex-col transition-colors duration-300"
            >
              <Navbar />
              <main className="flex-1">
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<HomePage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/appointments" element={<AppointmentsPage />} />

                  {/* Protected Patient Routes (Female & Male) */}
                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute>
                        <DashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/vitals"
                    element={
                      <ProtectedRoute>
                        <WellnessPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/wellness"
                    element={
                      <ProtectedRoute>
                        <WellnessPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/nutrition"
                    element={
                      <ProtectedRoute>
                        <NutritionPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/cycle"
                    element={
                      <ProtectedRoute>
                        <CycleTrackerPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/vitality"
                    element={
                      <ProtectedRoute>
                        <MaleVitalityPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/records"
                    element={
                      <ProtectedRoute>
                        <RecordsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/goals"
                    element={
                      <ProtectedRoute>
                        <GoalsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <ProfilePage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Protected Admin Console */}
                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <AdminDashboardPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Fallback */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </Router>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
