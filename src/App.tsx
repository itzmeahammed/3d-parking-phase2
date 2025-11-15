import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './contexts/AppContext';
import Header from './components/Layout/Header';
import Dashboard from './components/Dashboard/Dashboard';
import Analytics from './components/Analytics/Analytics';
import Bookings from './components/Bookings/Bookings';
import Support from './components/Support/Support';
import AuthModal from './components/Auth/AuthModal';
import LandingPage from './components/Landing/LandingPage';
import { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { ActiveView } from './types';

const AppContent: React.FC = () => {
  const { isAuthenticated } = useApp();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [showLanding, setShowLanding] = useState(!isAuthenticated);

  useEffect(() => {
    setShowLanding(!isAuthenticated);
  }, [isAuthenticated]);

  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard />;
      case 'bookings':
        return <Bookings />;
      case 'analytics':
        return <Analytics />;
      case 'support':
        return <Support />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1F2937',
            color: '#F9FAFB',
            borderRadius: '16px',
            padding: '16px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          },
          success: {
            style: {
              background: '#065F46',
              color: '#D1FAE5',
            },
          },
          error: {
            style: {
              background: '#991B1B',
              color: '#FEE2E2',
            },
          },
        }}
      />
      
      <AnimatePresence mode="wait">
        {showLanding ? (
          <LandingPage 
            key="landing"
            onGetStarted={() => setIsAuthModalOpen(true)} 
          />
        ) : (
          <motion.div
            key="app"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Header activeView={activeView} setActiveView={setActiveView} />
            <AnimatePresence mode="wait">
              <motion.div
                key={activeView}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                {renderActiveView()}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;