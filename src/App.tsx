import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useAuthStore } from './stores/useAuthStore';
import './stores/useThemeStore';
import { ToastContainer } from './components/ToastContainer';
import { ThemeToggle } from './components/ThemeToggle';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { WizardApp } from './components/wizard/WizardApp';
import { CustomersPage } from './pages/CustomersPage';
import { UsersPage } from './pages/UsersPage';
import { EndpointsPage } from './pages/EndpointsPage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';

function AppLayout() {
  const { pathname } = useLocation();
  const isLoginPage = pathname === '/login';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans selection:bg-indigo-500 selection:text-white transition-colors duration-200">
      {isLoginPage ? (
        <div className="fixed top-4 right-4 z-50">
          <ThemeToggle />
        </div>
      ) : (
        <Navbar />
      )}
      <ToastContainer />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<WizardApp />} />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/endpoints" element={<EndpointsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export function App() {
  const checkSession = useAuthStore((s) => s.checkSession);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;
