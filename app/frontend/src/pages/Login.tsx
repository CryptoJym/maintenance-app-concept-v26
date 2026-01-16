import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { client } from '../lib/api';
import { Mail, ArrowRight, Lock, User } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Login() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [showDemoLogin, setShowDemoLogin] = useState(false);
  const [demoEmail, setDemoEmail] = useState('');
  const [demoPassword, setDemoPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    await client.auth.toLogin();
  };

  const handleDemoLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simple demo credentials validation
    if (demoEmail && demoPassword.length >= 6) {
      // Store demo user info in localStorage
      const demoUser = {
        id: 'demo-user-' + Date.now(),
        email: demoEmail,
        name: demoEmail.split('@')[0],
        isDemoMode: true
      };
      
      localStorage.setItem('demo_user', JSON.stringify(demoUser));
      localStorage.setItem('demo_auth_token', 'demo-token-' + Date.now());
      
      toast({
        title: "Demo Login Successful!",
        description: "You're now using the app in demo mode.",
      });
      
      // Redirect to onboarding or dashboard
      setTimeout(() => {
        window.location.href = '/';
      }, 500);
    } else {
      toast({
        title: "Invalid Credentials",
        description: "Please enter a valid email and password (min 6 characters).",
        variant: "destructive"
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-600 via-emerald-500 to-teal-600 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-2xl p-8">
          {/* Logo and Title */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-600 rounded-2xl shadow-lg mb-3">
              <span className="text-white font-bold text-3xl">U</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-1">Welcome to Upkeep</h1>
            <p className="text-gray-600 text-sm">Your home maintenance companion</p>
          </div>

          {/* Features Grid - Compact */}
          <div className="grid grid-cols-2 gap-3 mb-8">
            <div className="text-center p-3 bg-emerald-50 rounded-xl">
              <div className="text-2xl mb-1">🏠</div>
              <p className="text-xs font-medium text-gray-700">Track Assets</p>
            </div>
            <div className="text-center p-3 bg-blue-50 rounded-xl">
              <div className="text-2xl mb-1">📅</div>
              <p className="text-xs font-medium text-gray-700">Schedule Tasks</p>
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-xl">
              <div className="text-2xl mb-1">🔔</div>
              <p className="text-xs font-medium text-gray-700">Get Reminders</p>
            </div>
            <div className="text-center p-3 bg-orange-50 rounded-xl">
              <div className="text-2xl mb-1">🔧</div>
              <p className="text-xs font-medium text-gray-700">Find Pros</p>
            </div>
          </div>

          {!showDemoLogin ? (
            <>
              {/* Demo Mode Button - Highlighted */}
              <div className="mb-6">
                <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-4 mb-4">
                  <div className="flex items-start gap-3">
                    <div className="text-2xl">🧪</div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 text-sm mb-1">Beta Testing Mode</h3>
                      <p className="text-xs text-gray-600 mb-3">
                        Create a demo account to test the app without using your real credentials
                      </p>
                      <button
                        onClick={() => setShowDemoLogin(true)}
                        className="w-full bg-amber-500 hover:bg-amber-600 text-white font-semibold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2 touch-manipulation"
                      >
                        <User className="h-5 w-5" />
                        Create Demo Account
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sign In Section */}
              <div className="mb-6">
                <h2 className="text-sm font-semibold text-gray-700 mb-3">Already have an Atoms account?</h2>
                <button
                  onClick={handleLogin}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3.5 px-6 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2 touch-manipulation"
                >
                  Sign In with Atoms
                  <ArrowRight className="h-5 w-5" />
                </button>
              </div>

              {/* Divider */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white text-gray-500 font-medium">or</span>
                </div>
              </div>

              {/* Create Account Section */}
              <div>
                <h2 className="text-sm font-semibold text-gray-700 mb-3">Create Atoms Account</h2>
                
                {/* Email Sign Up */}
                <button
                  onClick={handleLogin}
                  className="w-full bg-white hover:bg-gray-50 text-gray-900 font-semibold py-3.5 px-6 rounded-xl border-2 border-gray-200 hover:border-gray-300 shadow-sm hover:shadow transition-all duration-200 flex items-center justify-center gap-3 mb-3 touch-manipulation"
                >
                  <Mail className="h-5 w-5 text-gray-600" />
                  Sign Up with Email
                </button>

                {/* Social Login Options */}
                <div className="space-y-3">
                  <button
                    onClick={handleLogin}
                    className="w-full bg-white hover:bg-gray-50 text-gray-900 font-semibold py-3.5 px-6 rounded-xl border-2 border-gray-200 hover:border-gray-300 shadow-sm hover:shadow transition-all duration-200 flex items-center justify-center gap-3 touch-manipulation"
                  >
                    <svg className="h-5 w-5" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    Continue with Google
                  </button>

                  <button
                    onClick={handleLogin}
                    className="w-full bg-white hover:bg-gray-50 text-gray-900 font-semibold py-3.5 px-6 rounded-xl border-2 border-gray-200 hover:border-gray-300 shadow-sm hover:shadow transition-all duration-200 flex items-center justify-center gap-3 touch-manipulation"
                  >
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                    </svg>
                    Continue with Apple
                  </button>

                  <button
                    onClick={handleLogin}
                    className="w-full bg-white hover:bg-gray-50 text-gray-900 font-semibold py-3.5 px-6 rounded-xl border-2 border-gray-200 hover:border-gray-300 shadow-sm hover:shadow transition-all duration-200 flex items-center justify-center gap-3 touch-manipulation"
                  >
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="#00A4EF">
                      <path d="M11.4 24H0V12.6h11.4V24zM24 24H12.6V12.6H24V24zM11.4 11.4H0V0h11.4v11.4zm12.6 0H12.6V0H24v11.4z" />
                    </svg>
                    Continue with Microsoft
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Demo Login Form */}
              <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-4 mb-6">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">🧪</span>
                  <h3 className="font-semibold text-gray-900">Demo Account Setup</h3>
                </div>
                <p className="text-xs text-gray-600 mb-4">
                  Create any email/password combo for testing. This won't be a real account.
                </p>
              </div>

              <form onSubmit={handleDemoLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Demo Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="email"
                      value={demoEmail}
                      onChange={(e) => setDemoEmail(e.target.value)}
                      placeholder="test@example.com"
                      className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Demo Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="password"
                      value={demoPassword}
                      onChange={(e) => setDemoPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                      required
                      minLength={6}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Any password works (min 6 chars)</p>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 text-white font-semibold py-3.5 px-6 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2 touch-manipulation"
                >
                  {isLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Creating Demo Account...
                    </>
                  ) : (
                    <>
                      <User className="h-5 w-5" />
                      Create Demo Account
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowDemoLogin(false)}
                  className="w-full text-gray-600 hover:text-gray-900 font-medium py-2 text-sm touch-manipulation"
                >
                  ← Back to login options
                </button>
              </form>
            </>
          )}

          {/* Footer */}
          <p className="text-center text-xs text-gray-500 mt-6">
            {showDemoLogin ? 'Demo mode for testing only' : 'Secure authentication powered by Atoms'}
          </p>
        </div>
      </div>
    </div>
  );
}