import { useEffect, useState } from 'react';
import { client } from '../lib/api';

export default function AuthCallback() {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleCallback = async () => {
      try {
        await client.auth.login();
        // Add a small delay to ensure token is properly saved
        await new Promise(resolve => setTimeout(resolve, 500));
        // Use replace to prevent back button issues
        window.location.replace('/');
      } catch (err: any) {
        console.error('Auth callback error:', err);
        setError('Authentication failed. Please try again.');
        // Redirect to login after 2 seconds
        setTimeout(() => {
          window.location.replace('/');
        }, 2000);
      }
    };

    handleCallback();
  }, []);

  // Only show UI if there's an error
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-emerald-600">
        <div className="text-center bg-white rounded-2xl p-8 shadow-2xl max-w-md mx-4">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Authentication Error</h2>
          <p className="text-gray-600">{error}</p>
          <p className="text-sm text-gray-500 mt-4">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  // Show nothing during successful authentication - just a blank page
  // This prevents any UI flash during the redirect
  return null;
}