'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '../../lib/auth-service';
import { LogOut, CheckCircle, AlertCircle } from 'lucide-react';

export default function LogoutPage() {
  const [isLoggingOut, setIsLoggingOut] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const performLogout = async () => {
      try {
        // Call the logout service
        await authService.logout();
        
        // Wait a moment to show success state
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Redirect to signin page
        router.push('/auth/signin');
      } catch (err: any) {
        console.error('Logout error:', err);
        setError(err.message || 'Logout failed. Please try again.');
        setIsLoggingOut(false);
      }
    };

    performLogout();
  }, [router]);

  const handleManualLogout = async () => {
    setIsLoggingOut(true);
    setError(null);
    
    try {
      await authService.logout();
      router.push('/auth/signin');
    } catch (err: any) {
      setError(err.message || 'Logout failed. Please try again.');
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-sm border border-white/20 text-center">
          {/* Header */}
          <div className="flex items-center justify-center mb-6">
            <div className="relative">
              <span className="text-2xl font-bold text-gray-900">synter</span>
              <span className="text-2xl font-bold text-blue-600">ai</span>
              <span className="text-2xl font-bold text-gray-900">q</span>
              <div className="absolute -top-1 left-[calc(50%-0.5rem)] w-2 h-2 bg-red-500 rounded-full"></div>
              <div className="absolute -top-1 left-[calc(50%+0.5rem)] w-2 h-2 bg-blue-500 rounded-full"></div>
            </div>
          </div>

          {isLoggingOut && !error ? (
            <>
              {/* Logging Out State */}
              <div className="mb-6">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <LogOut className="h-8 w-8 text-blue-600 animate-pulse" />
                </div>
                <h1 className="text-xl font-semibold text-gray-900 mb-2">
                  Logging Out...
                </h1>
                <p className="text-gray-600">
                  Please wait while we securely log you out.
                </p>
              </div>

              {/* Loading Animation */}
              <div className="flex justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            </>
          ) : error ? (
            <>
              {/* Error State */}
              <div className="mb-6">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="h-8 w-8 text-red-600" />
                </div>
                <h1 className="text-xl font-semibold text-gray-900 mb-2">
                  Logout Failed
                </h1>
                <p className="text-gray-600 mb-4">
                  {error}
                </p>
              </div>

              {/* Retry Button */}
              <button
                onClick={handleManualLogout}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
              >
                Try Again
              </button>
            </>
          ) : (
            <>
              {/* Success State (briefly shown before redirect) */}
              <div className="mb-6">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
                <h1 className="text-xl font-semibold text-gray-900 mb-2">
                  Successfully Logged Out
                </h1>
                <p className="text-gray-600">
                  Redirecting to sign in page...
                </p>
              </div>
            </>
          )}

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              Thank you for using SynteraIQ
            </p>
          </div>
        </div>
      </div>
    </div>
  );
} 