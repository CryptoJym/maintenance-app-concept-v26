import { Link, useLocation, useNavigate } from 'react-router-dom';
import { client } from '../lib/api';
import { Home, Calendar, Package, BookOpen, Wrench, Settings } from 'lucide-react';

interface MobileLayoutProps {
  children: React.ReactNode;
}

export default function MobileLayout({ children }: MobileLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      localStorage.clear();
      sessionStorage.clear();
      await client.auth.logout();
      window.location.href = '/?logout=' + Date.now();
    } catch (error) {
      console.error('Logout error:', error);
      localStorage.clear();
      sessionStorage.clear();
      window.location.href = '/?logout=' + Date.now();
    }
  };

  const navItems = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/calendar', label: 'Calendar', icon: Calendar },
    { path: '/assets', label: 'Assets', icon: Package },
    { path: '/tasks', label: 'Tasks', icon: BookOpen },
    { path: '/providers', label: 'Services', icon: Wrench },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Minimal Header - Mobile Optimized */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="px-4 sm:px-6">
          <div className="flex items-center justify-between h-14">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">U</span>
              </div>
              <span className="text-xl font-bold text-gray-900">Upkeep</span>
            </Link>

            <button
              onClick={() => navigate('/settings')}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors touch-manipulation"
            >
              <Settings className="h-5 w-5 text-gray-600" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content - Mobile Optimized Padding */}
      <main className="px-4 sm:px-6 py-4 sm:py-6 relative z-0">
        {children}
      </main>

      {/* Bottom Tab Bar - iOS Style */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 touch-manipulation">
        <div className="flex items-center justify-around h-16 px-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center justify-center flex-1 h-full space-y-1 transition-colors touch-manipulation ${
                  isActive
                    ? 'text-emerald-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <Icon className={`h-6 w-6 ${isActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
                <span className={`text-xs ${isActive ? 'font-semibold' : 'font-medium'}`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}