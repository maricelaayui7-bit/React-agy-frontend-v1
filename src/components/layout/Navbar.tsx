import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useShallow } from 'zustand/react/shallow';
import { useAuthStore } from '../../stores/useAuthStore';
import { ThemeToggle } from '../ThemeToggle';
import { NavbarUserMenu } from './NavbarUserMenu';
import {
  LayoutDashboard,
  Wand2,
  Users,
  Receipt,
  UserCheck,
  Server,
  Layers,
  Menu,
  X,
} from 'lucide-react';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
    isActive
      ? 'bg-indigo-600 text-white shadow-xs'
      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
  }`;

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuthStore(
    useShallow((s) => ({
      user: s.user,
      isAuthenticated: s.isAuthenticated,
      isAdmin: s.isAdmin,
      logout: s.logout,
    }))
  );

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#0d101d]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/80 shadow-xs transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Logo & Brand */}
          <NavLink
            to={isAuthenticated ? '/' : '/wizard'}
            end
            onClick={closeMobileMenu}
            className="flex items-center gap-2.5 shrink-0 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <div
              className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-md shadow-indigo-100 dark:shadow-none shrink-0"
              aria-hidden="true"
            >
              <Layers className="w-5 h-5" />
            </div>
            <div className="shrink-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 dark:text-white text-base tracking-tight whitespace-nowrap">
                  AGY <span className="text-indigo-600 dark:text-indigo-400">Security</span>
                </span>
                <span className="hidden 2xl:inline-block px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 rounded-full border border-indigo-200 dark:border-indigo-800">
                  v1.0
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden xl:block whitespace-nowrap">
                Spring Boot + React
              </p>
            </div>
          </NavLink>

          {/* Desktop Navigation Links */}
          <nav aria-label="Navegación principal" className="hidden lg:flex items-center gap-1">
            <NavLink to="/" end className={navLinkClass}>
              <LayoutDashboard className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Dashboard</span>
            </NavLink>

            <NavLink to="/customers" className={navLinkClass}>
              <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Clientes</span>
            </NavLink>

            <NavLink to="/invoices" className={navLinkClass}>
              <Receipt className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Facturación</span>
            </NavLink>

            {isAdmin && (
              <NavLink to="/users" className={navLinkClass}>
                <UserCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Usuarios</span>
                <span className="hidden xl:inline-block text-[10px] px-1.5 py-0.5 bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 rounded font-semibold border border-amber-200 dark:border-amber-800">
                  ADMIN
                </span>
              </NavLink>
            )}

            <NavLink to="/wizard" className={navLinkClass}>
              <Wand2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Wizard</span>
            </NavLink>

            <NavLink to="/endpoints" className={navLinkClass}>
              <Server className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Endpoints</span>
            </NavLink>
          </nav>

          {/* Theme switch, User profile & Mobile Menu Trigger */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <ThemeToggle />
            <NavbarUserMenu user={user} isAuthenticated={isAuthenticated} onLogout={logout} />
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav"
              aria-label={mobileMenuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            id="mobile-nav"
            aria-label="Navegación móvil"
            className="lg:hidden py-3 border-t border-slate-100 dark:border-slate-800 space-y-1 animate-fadeIn"
          >
            <NavLink to="/" end onClick={closeMobileMenu} className={navLinkClass}>
              <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
              <span>Dashboard</span>
            </NavLink>
            <NavLink to="/customers" onClick={closeMobileMenu} className={navLinkClass}>
              <Users className="w-4 h-4" aria-hidden="true" />
              <span>Clientes</span>
            </NavLink>
            <NavLink to="/invoices" onClick={closeMobileMenu} className={navLinkClass}>
              <Receipt className="w-4 h-4" aria-hidden="true" />
              <span>Facturación</span>
            </NavLink>
            {isAdmin && (
              <NavLink to="/users" onClick={closeMobileMenu} className={navLinkClass}>
                <UserCheck className="w-4 h-4" aria-hidden="true" />
                <span>Usuarios</span>
                <span className="ml-auto text-[10px] px-1.5 py-0.5 bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 rounded font-semibold border border-amber-200 dark:border-amber-800">
                  ADMIN
                </span>
              </NavLink>
            )}
            <NavLink to="/wizard" onClick={closeMobileMenu} className={navLinkClass}>
              <Wand2 className="w-4 h-4" aria-hidden="true" />
              <span>Wizard</span>
            </NavLink>
            <NavLink to="/endpoints" onClick={closeMobileMenu} className={navLinkClass}>
              <Server className="w-4 h-4" aria-hidden="true" />
              <span>Endpoints</span>
            </NavLink>
          </nav>
        )}
      </div>
    </header>
  );
};
