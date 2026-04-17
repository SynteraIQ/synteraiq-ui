"use client";

import { useAuth } from "@/src/features/platform/auth/providers/AuthContext";
import { Button, Input } from "@synteraiq/design-system";
import { Mail, Eye, EyeOff, ArrowRight } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import { toast } from "sonner";
import Image from "next/image";
import imgSrc from "@/public/GMRLogo.png";
import {
  isAuthDevEnvironment,
  AUTH_PRODUCT_TITLE,
} from "@/src/features/platform/auth/utils/auth-ui-environment";

function SignInContent() {
  const isDev = isAuthDevEnvironment();

  // Always call hooks unconditionally at the top
  const {
    login,
    user,
    isBackendAuthenticated,
    isLoadingInitialAuth
  } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();

  // Form state
  const [step, setStep] = useState<'email' | 'method'>('email'); // Two-step flow
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  // Loading states
  const [isPasswordLoading, setIsPasswordLoading] = useState(false);
  
  // UI states
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");

  // Check if user is already authenticated and redirect
  useEffect(() => {
    if (!isLoadingInitialAuth && isBackendAuthenticated && user) {
      console.log('[SignIn] User is already authenticated, redirecting...', {
        user: user.email,
        accountSlug: user.account_slug,
        isBackendAuthenticated
      });
      
      // Redirect to user's account page or root
      const redirectPath = user.account_slug ? `/${user.account_slug}` : '/';
      router.replace(redirectPath);
    }
  }, [isLoadingInitialAuth, isBackendAuthenticated, user, router]);

  // Handle URL parameters on component mount
  useEffect(() => {
    const emailParam = searchParams.get('email');
    const messageParam = searchParams.get('message');

    if (emailParam) {
      setEmail(decodeURIComponent(emailParam));
      setStep('method'); // Move to method selection if email is prefilled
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

  // Handle email submission (first step)
  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setStep('method');
      setError("");
    }
  };

  // Handle password login
  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPasswordLoading(true);
    setError("");
    setInfoMessage("");

    try {
      await login(email, password);
    } catch (error: any) {
      console.error('[Sign In] Password login failed:', error);
      
      // Handle network errors
      if (error.code === 'NETWORK_ERROR' || error.isNetworkError) {
        setError('Network error. Please check your internet connection and try again.');
        toast.error('Connection failed', {
          description: 'Unable to reach the server. Please check your internet connection.'
        });
      }
      // Handle authentication errors (401 or AUTH_FAILED code)
      else if (error.statusCode === 401 || error.code === 'AUTH_FAILED' || error.code === 'INVALID_CREDENTIALS') {
        setError(error.message || 'Invalid email or password. Please try again.');
        toast.error('Invalid credentials');
      }
      // Handle account locked/suspended
      else if (error.statusCode === 403) {
        setError('Your account has been suspended. Please contact support.');
        toast.error('Account suspended');
      }
      // Handle server errors
      else if (error.statusCode >= 500) {
        setError('Server error. Please try again later.');
        toast.error('Server error', {
          description: 'Our servers are experiencing issues. Please try again later.'
        });
      }
      // Handle unknown errors
      else {
        setError(error.message || 'Sign in failed. Please try again.');
        toast.error('Sign in failed');
      }
    } finally {
      setIsPasswordLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Main Card */}
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-8">
          {/* Header/Branding */}
          <div className="text-center mb-8">
            <div className="flex flex-col items-center justify-center mb-4 space-y-3">
              <Image
                src={imgSrc}
                alt="GMR Group"
                className="h-12 w-auto"
                priority
              />
              <div className="space-y-1">
                <h2 className="text-lg font-semibold text-gray-900">{AUTH_PRODUCT_TITLE}</h2>
                <p className="text-xs text-muted-foreground">
                  {isDev ? 'Development' : 'Sign in to continue'}
                </p>
              </div>
            </div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">
              Sign In
            </h1>
          </div>

          {/* Step 1: Email or User ID Entry */}
          {step === 'email' && (
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              {/* Email or User ID Field */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Email or User ID
                </label>
                <Input
                  id="email"
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com or your user ID"
                  className="w-full h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500 text-gray-900 placeholder:text-gray-500"
                  required
                  autoFocus
                />
                <p className="mt-1.5 text-xs text-gray-500">
                  Enter your email address or employee/user ID.
                </p>
              </div>

              {/* Info Message */}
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
              <Button
                type="submit"
                className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-medium"
              >
                Continue
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </form>
          )}

          {/* Step 2: Authentication Method Selection */}
          {step === 'method' && (
            <>
              {/* Show email with edit option */}
              <div className="mb-6 p-3 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Mail className="h-4 w-4 text-gray-500" />
                    <span className="text-sm font-medium text-gray-900">{email}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setStep('email');
                      setError("");
                      setInfoMessage("");
                    }}
                    className="text-xs text-blue-600 hover:text-blue-700 hover:underline font-medium"
                  >
                    Change
                  </button>
                </div>
              </div>

              {/* Password Login Form (Default) */}
              <form onSubmit={handlePasswordLogin} className="space-y-4">
                  {/* Password Field */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label
                        htmlFor="password"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Password
                      </label>
                      <a
                        href="/auth/reset"
                        className="text-xs text-blue-600 hover:text-blue-700 hover:underline"
                      >
                        Forgot password?
                      </a>
                    </div>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full h-11 pr-10 border-gray-300 focus:border-blue-500 focus:ring-blue-500 text-gray-900 placeholder:text-gray-500"
                        required
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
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

                  {/* Sign In Button */}
                  <Button
                    type="submit"
                    data-testid="test-signin-button"
                    disabled={isPasswordLoading}
                    className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-medium"
                  >
                    {isPasswordLoading ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Signing in...
                      </span>
                    ) : (
                      <>
                        Sign In
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </>
                    )}
                  </Button>
                </form>
            </>
          )}

          {isDev && (
            <div className="text-center mt-6">
              <p className="text-sm text-gray-600">
                Don&apos;t have an account?{" "}
                <a
                  href="/auth/signup"
                  className="text-blue-600 hover:text-blue-700 hover:underline font-medium"
                >
                  Sign up
                </a>
              </p>
            </div>
          )}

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
