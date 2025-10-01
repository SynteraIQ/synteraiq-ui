"use client";

import { useAuth } from "@/src/providers/AuthContext";
import { AzureAuthTest } from "@/src/components/AzureAuthTest";
import { LogoutTest } from "@/src/components/LogoutTest";
import { AuthRedirectTest } from "@/src/components/AuthRedirectTest";
import { Button, Input } from "@synteraiq/design-system";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import { useIsAuthenticated } from "@azure/msal-react";

function SignInContent() {
  // Determine if we're in development environment
  const isDev = process.env.NODE_ENV === 'development' || process.env.NEXT_PUBLIC_ENV === 'development';
  const { 
    quickLogin, 
    login, 
    loginWithAzure, 
    user, 
    isBackendAuthenticated, 
    isAzureAuthenticated,
    isLoadingInitialAuth 
  } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();
  
  // Check if Azure MSAL is available (will be false during initialization)
  let isAzureReady = false;
  try {
    isAzureReady = useIsAuthenticated() !== undefined; // This will throw if MSAL not ready
  } catch (error) {
    isAzureReady = false; // MSAL not initialized yet
  }

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");

  // Check if user is already authenticated and redirect
  useEffect(() => {
    if (!isLoadingInitialAuth && isBackendAuthenticated && user) {
      console.log('[SignIn] User is already authenticated, redirecting...', {
        user: user.email,
        accountSlug: user.account_slug,
        isAzureAuthenticated,
        isBackendAuthenticated
      });
      
      // Redirect to user's account page or root
      const redirectPath = user.account_slug ? `/${user.account_slug}` : '/';
      router.replace(redirectPath);
    }
  }, [isLoadingInitialAuth, isBackendAuthenticated, user, router, isAzureAuthenticated]);

  // Handle URL parameters on component mount
  useEffect(() => {
    const emailParam = searchParams.get('email');
    const messageParam = searchParams.get('message');

    if (emailParam) {
      setEmail(decodeURIComponent(emailParam));
    }

    if (messageParam === 'account-exists') {
      setInfoMessage("Welcome back! Your account already exists. Please sign in with your password.");
    } else if (messageParam === 'password-reset') {
      setInfoMessage("Password reset successful! You can now sign in with your new password.");
    } else if (messageParam) {
      // Handle other messages (like logout messages)
      setInfoMessage(decodeURIComponent(messageParam));
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const success = await login(email, password);
    if (success) {
      router.push("/");
    } else {
      setError("Login failed. Please try again.");
    }

    setIsLoading(false);

  };

  // Show loading state while checking authentication
  // if (isLoadingInitialAuth) {
  //   return (
  //     <div className="min-h-screen flex items-center justify-center bg-gray-50">
  //       <div className="text-center">
  //         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
  //         <p className="text-gray-600">Checking authentication...</p>
  //       </div>
  //     </div>
  //   );
  // }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Main Card */}
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-8">
          {/* Header/Branding */}
          <div className="text-center mb-8">
            <div className="flex flex-col items-center justify-center mb-4 space-y-3">
              {isDev ? (
                /* Dev Environment - SynteraIQ Branding */
                <>
                  <div className="text-3xl font-bold">
                    <span className="text-gray-900">syntera</span><span className="text-primary">iq</span>
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-lg font-semibold text-primary">AI Assistant Platform</h2>
                    <p className="text-xs text-muted-foreground">Development Environment</p>
                  </div>
                </>
              ) : (
                /* Production - GMR Branding */
                <>
                  <img
                    src="/GMRLogo.png"
                    alt="GMR Logo"
                    className="h-12 w-auto"
                  />
                  <div className="space-y-1">
                    <h2 className="text-lg font-semibold text-primary">AI Assistant Platform</h2>
                    <p className="text-xs text-muted-foreground">Secure • Intelligent • Enterprise-ready</p>
                  </div>
                </>
              )}
            </div>
            <h1 className="text-2xl font-semibold text-gray-900">
              Sign In
            </h1>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Email address*
              </label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500 text-gray-900 placeholder:text-gray-500"
                required
              />
            </div>

            {/* Password Field */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Password*
              </label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full h-11 pr-10 border-gray-300 focus:border-blue-500 focus:ring-blue-500 text-gray-900 placeholder:text-gray-500"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-sm"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>


            {/* Info Message (from redirect) */}
            {infoMessage && (
              <div className="text-blue-600 text-sm bg-blue-50 border border-blue-200 rounded-md p-3">
                {infoMessage}
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-md p-3">
                {error}
              </div>
            )}

            {/* Continue Button */}
            <div className="space-y-3 flex flex-col">
              <Button
                type="submit"
                data-testid="test-continue-button"
                disabled={isLoading}
                className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-medium"
              >
                Continue
              </Button>
            </div>
          </form>

          {/* Azure SSO Login */}
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Or continue with</span>
              </div>
            </div>
            
            <div className="mt-6">
              <Button
                type="button"
                onClick={async () => {
                  if (!isAzureReady) return;
                  
                  setIsLoading(true);
                  setError("");
                  try {
                    await loginWithAzure();
                  } catch (error: any) {
                    setError(error.message || "Azure login failed");
                  } finally {
                    setIsLoading(false);
                  }
                }}
                disabled={isLoading || !isAzureReady}
                className="w-full h-11 bg-white border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-gray-900 font-medium flex items-center justify-center"
              >
                {!isAzureReady ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-gray-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Initializing Microsoft SSO...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 mr-2" viewBox="0 0 23 23">
                      <path fill="#f3f3f3" d="M0 0h23v23H0z"/>
                      <path fill="#f35325" d="M1 1h10v10H1z"/>
                      <path fill="#81bc06" d="M12 1h10v10H12z"/>
                      <path fill="#05a6f0" d="M1 12h10v10H1z"/>
                      <path fill="#ffba08" d="M12 12h10v10H12z"/>
                    </svg>
                    Sign in with Microsoft
                  </>
                )}
              </Button>
            </div>
          </div>


          {/* Powered by SynteraIQ - Inside the card */}
          <div className="text-center mt-6 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-600">
              Powered by{" "}
              <span className="font-semibold text-primary">SynteraIQ</span>
              <span className="text-gray-500 ml-1">• AI Assistant Platform</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <SignInContent />
    </Suspense>
  );
}
