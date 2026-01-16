import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MobileLayout from '../components/MobileLayout';
import { client } from '../lib/api';
import { ChevronRight, User, Bell, Shield, HelpCircle, LogOut, RotateCcw, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

export default function Settings() {
  const navigate = useNavigate();
  const [resetting, setResetting] = useState(false);
  
  // Check if in demo mode
  const isDemoMode = localStorage.getItem('demo_user') !== null;

  const handleLogout = async () => {
    try {
      // Clear demo mode data if present
      if (isDemoMode) {
        localStorage.removeItem('demo_user');
        localStorage.removeItem('demo_auth_token');
        localStorage.removeItem('demo_onboarding_completed');
      }
      
      localStorage.clear();
      sessionStorage.clear();
      
      if (!isDemoMode) {
        await client.auth.logout();
      }
      
      window.location.href = '/?logout=' + Date.now();
    } catch (error) {
      console.error('Logout error:', error);
      localStorage.clear();
      sessionStorage.clear();
      window.location.href = '/?logout=' + Date.now();
    }
  };

  const handleResetOnboarding = async () => {
    setResetting(true);
    try {
      if (isDemoMode) {
        localStorage.removeItem('demo_onboarding_completed');
        localStorage.removeItem('demo_user');
        localStorage.removeItem('demo_auth_token');
      } else {
        localStorage.removeItem('onboarding_completed');
        sessionStorage.clear();
        await client.auth.logout();
      }
      
      window.location.href = '/login?reset=true';
    } catch (error) {
      console.error('Reset error:', error);
      localStorage.removeItem('onboarding_completed');
      localStorage.removeItem('demo_onboarding_completed');
      window.location.href = '/login?reset=true';
    }
  };

  const settingsSections = [
    {
      title: 'Account',
      items: [
        { icon: User, label: 'Profile', action: () => {} },
        { icon: Bell, label: 'Notifications', action: () => {} },
        { icon: Shield, label: 'Privacy & Security', action: () => {} },
      ]
    },
    {
      title: 'Integrations',
      items: [
        { icon: Calendar, label: 'Calendar Integration', action: () => navigate('/calendar-integration') },
      ]
    },
    {
      title: 'Support',
      items: [
        { icon: HelpCircle, label: 'Help Center', action: () => {} },
        { icon: RotateCcw, label: 'Reset Onboarding', action: handleResetOnboarding, destructive: true },
      ]
    }
  ];

  return (
    <MobileLayout>
      <div className="space-y-6">
        {/* Mobile-Optimized Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-sm text-gray-600 mt-1">Manage your preferences</p>
          {isDemoMode && (
            <div className="mt-2 inline-flex items-center gap-2 bg-amber-100 text-amber-800 text-xs font-medium px-3 py-1 rounded-full">
              <span>🧪</span>
              Demo Mode Active
            </div>
          )}
        </div>

        {/* Settings Sections - Mobile Optimized */}
        <div className="space-y-6">
          {settingsSections.map((section, idx) => (
            <div key={idx}>
              <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3 px-1">
                {section.title}
              </h2>
              <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-200 overflow-hidden">
                {section.items.map((item, itemIdx) => {
                  const Icon = item.icon;
                  if (item.label === 'Reset Onboarding') {
                    return (
                      <AlertDialog key={itemIdx}>
                        <AlertDialogTrigger asChild>
                          <button
                            className="w-full flex items-center justify-between p-4 active:bg-gray-50 transition-colors touch-manipulation"
                          >
                            <div className="flex items-center gap-3">
                              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                                item.destructive ? 'bg-red-100' : 'bg-gray-100'
                              }`}>
                                <Icon className={`h-5 w-5 ${
                                  item.destructive ? 'text-red-600' : 'text-gray-600'
                                }`} />
                              </div>
                              <span className={`font-medium text-sm ${
                                item.destructive ? 'text-red-600' : 'text-gray-900'
                              }`}>
                                {item.label}
                              </span>
                            </div>
                            <ChevronRight className="h-5 w-5 text-gray-400" />
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="max-w-[calc(100vw-2rem)] rounded-2xl">
                          <AlertDialogHeader>
                            <AlertDialogTitle className="text-xl">Reset Onboarding?</AlertDialogTitle>
                            <AlertDialogDescription className="text-sm leading-relaxed">
                              This will log you out and reset your onboarding progress. You'll need to sign {isDemoMode ? 'in' : 'up'} again and go through the welcome flow.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
                            <AlertDialogCancel className="h-11 text-base font-semibold w-full sm:w-auto">
                              Cancel
                            </AlertDialogCancel>
                            <AlertDialogAction
                              onClick={handleResetOnboarding}
                              disabled={resetting}
                              className="h-11 text-base font-semibold bg-red-600 hover:bg-red-700 w-full sm:w-auto"
                            >
                              {resetting ? 'Resetting...' : 'Reset Onboarding'}
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    );
                  }
                  return (
                    <button
                      key={itemIdx}
                      onClick={item.action}
                      className="w-full flex items-center justify-between p-4 active:bg-gray-50 transition-colors touch-manipulation"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                          <Icon className="h-5 w-5 text-gray-600" />
                        </div>
                        <span className="font-medium text-gray-900 text-sm">{item.label}</span>
                      </div>
                      <ChevronRight className="h-5 w-5 text-gray-400" />
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Logout Button - Mobile Optimized */}
        <div className="pt-4">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                className="w-full h-12 text-base font-semibold border-2 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 touch-manipulation"
              >
                <LogOut className="h-5 w-5 mr-2" />
                Log Out
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="max-w-[calc(100vw-2rem)] rounded-2xl">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-xl">Log Out?</AlertDialogTitle>
                <AlertDialogDescription className="text-sm leading-relaxed">
                  Are you sure you want to log out of your {isDemoMode ? 'demo ' : ''}account?
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="flex-col sm:flex-row gap-2">
                <AlertDialogCancel className="h-11 text-base font-semibold w-full sm:w-auto">
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleLogout}
                  className="h-11 text-base font-semibold bg-red-600 hover:bg-red-700 w-full sm:w-auto"
                >
                  Log Out
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        {/* App Version - Mobile Optimized */}
        <div className="text-center pt-4 pb-2">
          <p className="text-xs text-gray-400">Upkeep v1.0.0 {isDemoMode && '(Demo Mode)'}</p>
        </div>
      </div>
    </MobileLayout>
  );
}