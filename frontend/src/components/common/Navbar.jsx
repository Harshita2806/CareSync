import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, LogOut, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ThemeToggle } from './ThemeToggle';
import { Logo } from './Logo';

export const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;
  const isHome = location.pathname === '/';
  const isAdmin = user?.role === 'admin';
  const isFemale = user?.gender === 'Female';

  // Determine dashboard destination when logged in
  const homeDestination = isAdmin ? '/admin' : '/dashboard';

  // Role-specific navigation items (only shown inside authenticated portal routes, never on '/')
  const roleNavItems = isAdmin
    ? [
        { to: '/admin', label: 'Admin Control' },
        { to: '/appointments', label: 'Doctors Directory' },
        { to: '/profile', label: 'Profile' }
      ]
    : isFemale
    ? [
        { to: '/dashboard', label: 'Today' },
        { to: '/vitals', label: 'Vitals' },
        { to: '/nutrition', label: 'Snap Plate' },
        { to: '/cycle', label: 'Cycle Care' },
        { to: '/appointments', label: 'Doctors' },
        { to: '/records', label: 'Health Book' },
        { to: '/goals', label: 'Goals' }
      ]
    : [
        { to: '/dashboard', label: 'Today' },
        { to: '/vitals', label: 'Vitals' },
        { to: '/nutrition', label: 'Snap Plate' },
        { to: '/vitality', label: 'Vitality Lab' },
        { to: '/appointments', label: 'Doctors' },
        { to: '/records', label: 'Health Book' },
        { to: '/goals', label: 'Goals' }
      ];

  // On Main Dashboard ('/'), keep navbar ultra-clean: CareSync Logo + Sign In (or Dashboard button) + Dark/Light Mode button
  const showPortalNav = isAuthenticated && !isHome;

  return (
    <header
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-soft)'
      }}
      className="sticky top-0 z-40 w-full border-b backdrop-blur-md transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center shrink-0">
          <Logo />
        </Link>

        {/* Portal Navigation Links (only inside Female / Male / Admin workspaces) */}
        {showPortalNav && (
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
            {roleNavItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                style={{
                  color: isActive(item.to) ? 'var(--accent)' : 'var(--text-muted)'
                }}
                className="transition-colors py-1 relative whitespace-nowrap font-medium hover:opacity-100"
              >
                <span className={isActive(item.to) ? 'font-semibold' : ''}>{item.label}</span>
                {isActive(item.to) && (
                  <span
                    style={{ backgroundColor: 'var(--accent)' }}
                    className="absolute -bottom-1 left-0 w-full h-0.5 rounded-full"
                  />
                )}
              </Link>
            ))}
          </nav>
        )}

        {/* Right Controls */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {isAuthenticated ? (
            <>
              {isHome ? (
                <Link
                  to={homeDestination}
                  className="btn-shine cs-btn inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold shadow-sm"
                >
                  {isAdmin && <ShieldCheck className="w-4 h-4" />}
                  <span>
                    {isAdmin
                      ? 'Open Admin Desk'
                      : isFemale
                      ? 'Female Dashboard'
                      : 'Male Dashboard'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    to="/profile"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      borderColor: 'var(--border-soft)'
                    }}
                    className="flex items-center gap-2 p-1 pr-3 rounded-full border transition-all"
                  >
                    <div
                      style={{ backgroundColor: 'var(--accent)' }}
                      className="w-8 h-8 rounded-full text-white flex items-center justify-center font-bold text-xs uppercase"
                    >
                      {user?.name ? user.name[0] : 'U'}
                    </div>
                    <div className="text-left hidden xl:block">
                      <div
                        className="text-xs font-semibold leading-tight"
                        style={{ color: 'var(--text-main)' }}
                      >
                        {user?.name?.split(' ')[0]}
                      </div>
                      <div
                        className="text-[10px] font-medium leading-tight"
                        style={{ color: 'var(--accent)' }}
                      >
                        {isAdmin ? 'Admin' : user?.gender || 'Member'}
                      </div>
                    </div>
                  </Link>

                  <button
                    onClick={handleLogout}
                    title="Sign Out"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      borderColor: 'var(--border-soft)',
                      color: 'var(--text-muted)'
                    }}
                    className="p-2.5 rounded-full border hover:opacity-80 transition-opacity"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          ) : (
            <Link
              to="/login"
              className="btn-shine cs-btn inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold shadow-sm"
            >
              <span>Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}

          {/* Dark / Light Mode Toggle */}
          <ThemeToggle />

          {/* Mobile Menu Button (when in portal) */}
          {showPortalNav && (
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-soft)',
                color: 'var(--text-main)'
              }}
              className="lg:hidden p-2.5 rounded-full border"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Drawer */}
      {showPortalNav && mobileMenuOpen && (
        <div
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-soft)'
          }}
          className="lg:hidden border-b px-5 pt-3 pb-6 space-y-1.5 animate-fade-in"
        >
          {roleNavItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileMenuOpen(false)}
              style={{
                backgroundColor: isActive(item.to) ? 'var(--accent-soft)' : 'transparent',
                color: isActive(item.to) ? 'var(--accent-ink)' : 'var(--text-main)'
              }}
              className="block px-4 py-2.5 rounded-2xl text-sm font-medium"
            >
              {item.label}
            </Link>
          ))}
          {!isAdmin && (
            <Link
              to="/profile"
              onClick={() => setMobileMenuOpen(false)}
              style={{ color: 'var(--text-main)' }}
              className="block px-4 py-2.5 rounded-2xl text-sm font-medium"
            >
              Profile & Health Baseline
            </Link>
          )}
        </div>
      )}
    </header>
  );
};
