import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { client } from './lib/api';
import AuthCallback from './pages/AuthCallback';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Onboarding from './pages/Onboarding';
import Assets from './pages/Assets';
import AssetDetail from './pages/AssetDetail';
import Calendar from './pages/Calendar';
import CalendarIntegration from './pages/CalendarIntegration';
import TaskLibrary from './pages/TaskLibrary';
import ServiceProviders from './pages/ServiceProviders';
import Settings from './pages/Settings';
import { Toaster } from './components/ui/toaster';

function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [authCheckKey, setAuthCheckKey] = useState(0);
  const [isDemoMode, setIsDemoMode] = useState(false);

  useEffect(() => {
    checkAuth();
  }, [authCheckKey]);

  const checkAuth = async () => {
    setLoading(true);
    
    // Check if user just logged out (logout query parameter present)
    const urlParams = new URLSearchParams(window.location.search);
    const isLogout = urlParams.has('logout');
    
    if (isLogout) {
      // User just logged out, don't check auth, just show login
      setUser(null);
      setNeedsOnboarding(false);
      setIsDemoMode(false);
      setLoading(false);
      // Clean up the URL without the logout parameter
      window.history.replaceState({}, '', '/');
      return;
    }
    
    // Check for demo mode first
    const demoUser = localStorage.getItem('demo_user');
    const demoToken = localStorage.getItem('demo_auth_token');
    
    if (demoUser && demoToken) {
      // Demo mode active
      const userData = JSON.parse(demoUser);
      setUser(userData);
      setIsDemoMode(true);
      
      // Check if demo user has completed onboarding
      const onboardingComplete = localStorage.getItem('demo_onboarding_completed');
      setNeedsOnboarding(!onboardingComplete);
      setLoading(false);
      return;
    }
    
    try {
      // Add a small delay to ensure token is available after redirect
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const userData = await client.auth.me();
      setUser(userData.data);
      setIsDemoMode(false);
      
      // Check if user has completed onboarding
      const homesResponse = await client.entities.homes.query({
        query: {},
        limit: 1
      });
      
      setNeedsOnboarding(homesResponse.data.items.length === 0);
    } catch (error) {
      setUser(null);
      setNeedsOnboarding(false);
      setIsDemoMode(false);
    } finally {
      setLoading(false);
    }
  };

  const handleOnboardingComplete = () => {
    if (isDemoMode) {
      localStorage.setItem('demo_onboarding_completed', 'true');
    }
    setNeedsOnboarding(false);
    // Force re-check auth to update state
    setAuthCheckKey(prev => prev + 1);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-emerald-600">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-2xl shadow-2xl mb-4">
            <span className="text-emerald-600 font-bold text-4xl">U</span>
          </div>
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/auth/callback" element={<AuthCallback />} />
        
        {!user ? (
          <>
            <Route path="*" element={<Login />} />
          </>
        ) : needsOnboarding ? (
          <>
            <Route path="/onboarding" element={<Onboarding onComplete={handleOnboardingComplete} />} />
            <Route path="*" element={<Navigate to="/onboarding" replace />} />
          </>
        ) : (
          <>
            <Route path="/" element={<Dashboard />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/calendar-integration" element={<CalendarIntegration />} />
            <Route path="/assets" element={<Assets />} />
            <Route path="/assets/:type/:id" element={<AssetDetail />} />
            <Route path="/tasks" element={<TaskLibrary />} />
            <Route path="/providers" element={<ServiceProviders />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        )}
      </Routes>
      <Toaster />
    </Router>
  );
}

export default App;