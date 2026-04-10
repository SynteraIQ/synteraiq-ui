"use client";

import { useAuth } from "@/src/features/platform/auth/providers/AuthContext";
import { Button, Input } from "@synteraiq/design-system";
import { Mail, Eye, EyeOff, Lock, ArrowRight } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import { magicLinkApiService } from "@/src/features/platform/auth/services/magic-link-api-service";
import { toast } from "sonner";
import Image from "next/image";
import imgSrc from "@/public/GMRLogo.png";
import {
  isAuthDevEnvironment,
  PRODUCTION_AUTH_PRODUCT_TITLE,
} from "@/src/features/platform/auth/utils/auth-ui-environment";

// Login method type
type LoginMethod = 'password' | 'magic-link';

function SignInContent() {
  const isDev = isAuthDevEnvironment();

  // Always call hooks unconditionally at the top
  const {
    login,
    user,
    isBackendAuthenticated,
    isAzureAuthenticated,
    isLoadingInitialAuth
  } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();

  // Form state
  const [step, setStep] = useState<'email' | 'method'>('email'); // Two-step flow
  const [loginMethod, setLoginMethod] = useState<LoginMethod>('password');
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  // Loading states
  const [isPasswordLoading, setIsPasswordLoading] = useState(false);
  const [isEmailLoading, setIsEmailLoading] = useState(false);
  
  // UI states
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [magicLinkSent, setMagicLinkSent] = useState(false);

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
      setStep('method'); // Move to method selection if email is prefilled
    }

    if (messageParam === 'account-exists') {
      setInfoMessage("Welcome back! Your account already exists. Please sign in with your password.");
      setLoginMethod('password'); // Switch to password method
    } else if (messageParam === 'password-reset') {
      setInfoMessage("Password reset successful! You can now sign in with your new password.");
      setLoginMethod('password'); // Switch to password method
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

  // Handle magic link login
  const handleMagicLinkLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsEmailLoading(true);
    setError("");
    setInfoMessage("");

    try {
      const response = await magicLinkApiService.sendMagicLink({
        email: email,
        link_type: 'email_login',
        redirect_path: '/',
      });

      setMagicLinkSent(true);
      toast.success("Magic link sent! Check your email.");
      console.log('[Sign In] Magic link sent successfully');
    } catch (error: any) {
      console.error('[Sign In] Failed to send magic link:', error);
      
      // Handle network errors first
      if (error.code === 'NETWORK_ERROR' || error.isNetworkError) {
        setError('Network error. Please check your internet connection and try again.');
        toast.error('Connection failed', {
          description: 'Unable to reach the server. Please check your internet connection.'
        });
      }
      // Handle rate limiting
      else if (error.code === 'RATE_LIMIT_EXCEEDED' || error.statusCode === 429) {
        setError('Too many magic link requests. You can request up to 3 links per 15 minutes. Please wait and try again.');
        toast.error('Rate limit exceeded', {
          description: 'Please wait a few minutes before requesting another magic link.'
        });
      }
      // Handle validation errors
      else if (error.code === 'VALIDATION_ERROR' || error.statusCode === 400) {
        setError(error.message || 'Please enter a valid email address.');
        toast.error('Invalid email');
      }
      // Handle email service errors
      else if (error.code === 'EMAIL_SERVICE_ERROR' || error.statusCode === 503) {
        setError('Email service is temporarily unavailable. Please try again in a few moments.');
        toast.error('Service temporarily unavailable', {
          description: 'Our email service is experiencing issues. Please try again shortly.'
        });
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
        setError(error.message || 'Failed to send magic link. Please try again.');
        toast.error('Request failed');
      }
    } finally {
      setIsEmailLoading(false);
    }
  };
  
  if (magicLinkSent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-8">
            <div className="text-center">
              <div className="mb-6">
                <div className="rounded-full h-16 w-16 bg-green-100 mx-auto flex items-center justify-center">
                  <Mail className="h-8 w-8 text-green-600" />
                </div>
              </div>
              
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                Check your email
              </h2>
              
              <p className="text-gray-600 mb-2">
                We sent a magic link to
              </p>
              <p className="text-lg font-medium text-gray-900 mb-4">
                {email}
              </p>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-blue-800">
                  Click the link in the email to sign in to your account.
                  <br />
                  <span className="text-xs text-blue-600">The link expires in 15 minutes.</span>
                </p>
              </div>
              
              <div className="space-y-3">
                <Button
                  onClick={() => {
                    setMagicLinkSent(false);
                    setEmail("");
                  }}
                  variant="outline"
                  className="w-full"
                >
                  Try different email
                </Button>
              </div>
            </div>

            {isDev && (
              <div className="text-center mt-6 pt-6 border-t border-gray-200">
                <p className="text-xs text-gray-600">
                  Powered by{" "}
                  <span className="font-semibold text-primary">SynteraIQ</span>
                  <span className="text-gray-500 ml-1">• AI Assistant Platform</span>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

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
                </>
              ) : (
                /* Production - GMR Branding */
                <>
                    <Image
                      src={imgSrc}
                    alt="GMR Logo"
                    className="h-12 w-auto"
                  />
                  <div className="space-y-1">
                    <h2 className="text-lg font-semibold text-primary">{PRODUCTION_AUTH_PRODUCT_TITLE}</h2>
                    <p className="text-xs text-muted-foreground">Secure • Intelligent • Enterprise-ready</p>
                  </div>
                </>
              )}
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
                  Enter your email address or employee/user ID. Magic link requires email.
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

                  {/* Magic Link Alternative */}
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={async () => {
                        setIsEmailLoading(true);
                        setError("");
                        setInfoMessage("");

                        try {
                          await magicLinkApiService.sendMagicLink({
                            email: email,
                            link_type: 'email_login',
                            redirect_path: '/',
                          });

                          setMagicLinkSent(true);
                          toast.success("Magic link sent! Check your email.");
                          console.log('[Sign In] Magic link sent successfully');
                        } catch (error: any) {
                          console.error('[Sign In] Failed to send magic link:', error);
                          
                          if (error.code === 'NETWORK_ERROR' || error.isNetworkError) {
                            setError('Network error. Please check your internet connection and try again.');
                            toast.error('Connection failed');
                          } else if (error.code === 'RATE_LIMIT_EXCEEDED' || error.statusCode === 429) {
                            setError('Too many magic link requests. Please wait and try again.');
                            toast.error('Rate limit exceeded');
                          } else if (error.code === 'VALIDATION_ERROR' || error.statusCode === 400) {
                            setError(error.message || 'Please enter a valid email address.');
                            toast.error('Invalid email');
                          } else if (error.code === 'EMAIL_SERVICE_ERROR' || error.statusCode === 503) {
                            setError('Email service is temporarily unavailable.');
                            toast.error('Service temporarily unavailable');
                          } else if (error.statusCode >= 500) {
                            setError('Server error. Please try again later.');
                            toast.error('Server error');
                          } else {
                            setError(error.message || 'Failed to send magic link.');
                            toast.error('Request failed');
                          }
                        } finally {
                          setIsEmailLoading(false);
                        }
                      }}
                      disabled={isEmailLoading || isPasswordLoading}
                      className="text-sm text-blue-600 hover:text-blue-700 hover:underline font-medium disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center"
                    >
                      {isEmailLoading ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 718-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 714 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Sending magic link...
                        </>
                      ) : (
                        <>
                          <Mail className="h-4 w-4 mr-1.5" />
                          Or sign in with magic link
                        </>
                      )}
                    </button>
                  </div>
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

          {isDev && (
            <div className="text-center mt-6 pt-6 border-t border-gray-200">
              <p className="text-xs text-gray-600">
                Powered by{" "}
                <span className="font-semibold text-primary">SynteraIQ</span>
                <span className="text-gray-500 ml-1">• AI Assistant Platform</span>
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
