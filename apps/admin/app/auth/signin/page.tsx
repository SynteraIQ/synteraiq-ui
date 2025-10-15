"use client";

import { useAuth } from "@/src/providers/AuthContext";
import { Button, Input } from "@synteraiq/design-system";
import { Mail, Eye, EyeOff, Check } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import { useIsAuthenticated } from "@azure/msal-react";
import { magicLinkApiService } from "@/src/services/magic-link-api-service";
import { toast } from "sonner";
import { usePublicAccountConfig } from "@/src/hooks/usePublicAccountConfig";
import { authPageStyles, getAuthBackgroundStyle, getAuthCardClasses } from '@synteraiq/design-system';

// Login method type
type LoginMethod = 'password' | 'magic-link';

function SignInContent() {
  // Fetch public account branding (no auth required)
  const {
    config,
    loading: configLoading,
    companyName,
    logoUrl,
    primaryColor,
    showStandardLogin,
    showSSOLogin: showSSOFromAPI,
    ssoProviderName,
    welcomeMessage,
    backgroundImageUrl,
  } = usePublicAccountConfig();
  
  // Environment variables take precedence over API config
  const ssoEnabled = process.env.NEXT_PUBLIC_SSO_ENABLED === 'true';
  const showSSOLogin = ssoEnabled || showSSOFromAPI;
  
  // Determine if we're in development environment
  const isDev = process.env.NODE_ENV === 'development' || process.env.NEXT_PUBLIC_ENV === 'development';
  const { 
    login,
    loginWithAzure, 
    user, 
    isBackendAuthenticated, 
    isAzureAuthenticated,
    isLoadingInitialAuth 
  } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();
  
  // Check if Azure MSAL is available
  let isAzureReady = false;
  try {
    isAzureReady = useIsAuthenticated() !== undefined;
  } catch (error) {
    isAzureReady = false;
  }

  // Form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [useMagicLink, setUseMagicLink] = useState(false);
  const [emailSubmitted, setEmailSubmitted] = useState(false);
  
  // Loading and error states
  const [isEmailLoading, setIsEmailLoading] = useState(false);
  const [isPasswordLoading, setIsPasswordLoading] = useState(false);
  const [isMicrosoftLoading, setIsMicrosoftLoading] = useState(false);
  
  // UI states
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [magicLinkSent, setMagicLinkSent] = useState(false);

  // Check if user is already authenticated and redirect
  useEffect(() => {
    if (!isLoadingInitialAuth && isBackendAuthenticated && user) {
      const redirectPath = user.account_slug ? `/${user.account_slug}/account` : '/';
      router.replace(redirectPath);
    }
  }, [isLoadingInitialAuth, isBackendAuthenticated, user, router, isAzureAuthenticated]);

  // Handle URL parameters
  useEffect(() => {
    const emailParam = searchParams.get('email');
    const messageParam = searchParams.get('message');

    if (emailParam) {
      setEmail(decodeURIComponent(emailParam));
      setEmailSubmitted(true); // Move to password step if email is prefilled
    }

    if (messageParam === 'account-exists') {
      setInfoMessage("Welcome back! Please sign in.");
    } else if (messageParam === 'password-reset') {
      setInfoMessage("Password reset successful! You can now sign in.");
    } else if (messageParam) {
      setInfoMessage(decodeURIComponent(messageParam));
    }
  }, [searchParams]);

  // Step 1: Email submission
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsEmailLoading(true);
    setError("");
    setInfoMessage("");

    // For now, just move to next step
    // In future, we can check if account exists, supports password, etc.
    setEmailSubmitted(true);
    setIsEmailLoading(false);
  };

  // Step 2: Password or Magic Link submission
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (useMagicLink) {
      // Send magic link
      setIsEmailLoading(true);
      setError("");
      
      try {
        await magicLinkApiService.sendMagicLink({
          email: email,
          link_type: 'email_login',
          redirect_path: '/',
        });

        setMagicLinkSent(true);
        toast.success("Magic link sent! Check your email.");
      } catch (error: any) {
        console.error('[Sign In] Failed to send magic link:', error);
        
        if (error.code === 'RATE_LIMIT_EXCEEDED' || error.statusCode === 429) {
          setError('Too many requests. Please wait a few minutes.');
        } else {
          setError(error.message || 'Failed to send magic link.');
        }
      } finally {
        setIsEmailLoading(false);
      }
    } else {
      // Login with password
      setIsPasswordLoading(true);
      setError("");
      
      try {
        const success = await login(email, password);
        
        if (success) {
          toast.success("Login successful!");
          // Auth context will handle redirect
        } else {
          setError("Invalid email or password");
        }
      } catch (error: any) {
        setError(error.message || "Login failed");
      } finally {
        setIsPasswordLoading(false);
      }
    }
  };

  const handleSSOLogin = async () => {
    if (!isAzureReady) return;
    
    setIsMicrosoftLoading(true);
    setError("");
    setInfoMessage("");
    
    try {
      await loginWithAzure();
    } catch (error: any) {
      setError(error.message || "SSO login failed");
      toast.error(`${ssoProviderName} login failed`, {
        description: error.message || 'Please try again'
      });
    } finally {
      setIsMicrosoftLoading(false);
    }
  };

  // Magic link sent screen
  if (magicLinkSent) {
    return (
    <div 
      className={authPageStyles.layout.container}
      style={getAuthBackgroundStyle(primaryColor)}
    >
      {/* Decorative background blobs */}
      <div className={authPageStyles.background.blobs.container}>
        <div className={authPageStyles.background.blobs.purple}></div>
        <div className={authPageStyles.background.blobs.pink}></div>
        <div className={authPageStyles.background.blobs.blue}></div>
      </div>
        <div className={authPageStyles.card.container}>
          <div className={authPageStyles.card.main}>
            {/* Card gradient overlay */}
            <div className={authPageStyles.card.overlay}></div>
            <div className={authPageStyles.card.content}>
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
                  Click the link in the email to sign in.
                  <br />
                  <span className="text-xs text-blue-600">The link expires in 15 minutes.</span>
                </p>
              </div>
              
              <Button
                onClick={() => {
                  setMagicLinkSent(false);
                  setEmailSubmitted(false);
                  setEmail("");
                  setPassword("");
                }}
                variant="outline"
                className="w-full"
              >
                Try different email
              </Button>
            </div>

            {/* Powered by */}
            {(config.branding.show_powered_by !== false) && (
              <div className="text-center mt-6 pt-6 border-t border-gray-200">
                <p className="text-xs text-gray-600">
                  Powered by{" "}
                  <span className="font-semibold" style={{ color: primaryColor || '#7c3aed' }}>
                    SynteraIQ
                  </span>
                </p>
              </div>
            )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={authPageStyles.layout.container}
      style={getAuthBackgroundStyle(primaryColor)}
    >
      {/* Decorative background blobs */}
      <div className={authPageStyles.background.blobs.container}>
        <div className={authPageStyles.background.blobs.purple}></div>
        <div className={authPageStyles.background.blobs.pink}></div>
        <div className={authPageStyles.background.blobs.blue}></div>
      </div>
      <div className={authPageStyles.card.container}>
        {/* Main Card */}
        <div className={authPageStyles.card.main}>
          {/* Card gradient overlay */}
          <div className={authPageStyles.card.overlay}></div>
          <div className={authPageStyles.card.content}>
          {/* Header/Branding */}
          <div className="text-center mb-8">
            <div className="flex flex-col items-center justify-center mb-4 space-y-3">
              {configLoading ? (
                <div className="animate-pulse">
                  <div className="h-12 w-32 bg-gray-200 rounded mb-3"></div>
                  <div className="h-4 w-24 bg-gray-200 rounded mx-auto"></div>
                </div>
              ) : logoUrl ? (
                <>
                  <img
                    src={logoUrl}
                    alt={`${companyName} Logo`}
                    className="h-12 w-auto mb-2"
                    style={primaryColor ? { filter: `drop-shadow(0 0 2px ${primaryColor}40)` } : undefined}
                  />
                  {isDev && <p className="text-xs text-muted-foreground">Development Environment</p>}
                </>
              ) : (
                <>
                  <div className="text-4xl font-bold mb-3">
                    <span className="text-gray-900">syntera</span>
                    <span 
                      className="bg-gradient-to-r from-purple-600 to-blue-500 bg-clip-text text-transparent"
                      style={primaryColor ? { 
                        background: `linear-gradient(to right, ${primaryColor}, ${primaryColor}99)`,
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent'
                      } : undefined}
                    >
                      iq
                    </span>
                  </div>
                  {isDev && <p className="text-xs text-muted-foreground">Development Environment</p>}
                </>
              )}
            </div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">
              {welcomeMessage || 'Sign In'}
            </h1>
          </div>

          {/* Login Form */}
          {showStandardLogin && !emailSubmitted && (
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              {/* Email Field */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Email address
                </label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full h-11"
                  required
                  autoFocus
                />
              </div>

              {/* Info/Error Messages */}
              {infoMessage && (
                <div className="text-blue-600 text-sm bg-blue-50 border border-blue-200 rounded-md p-3">
                  {infoMessage}
                </div>
              )}

              {error && (
                <div className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-md p-3">
                  {error}
                </div>
              )}

              {/* Continue Button */}
              <Button
                type="submit"
                disabled={isEmailLoading}
                className="w-full h-11 text-white font-medium transition-all hover:shadow-lg"
                style={{
                  background: primaryColor 
                    ? `linear-gradient(135deg, ${primaryColor} 0%, ${primaryColor}dd 100%)`
                    : 'linear-gradient(135deg, #7c3aed 0%, #6366f1 100%)',
                }}
              >
                {isEmailLoading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Checking...
                  </span>
                ) : (
                  'Continue'
                )}
              </Button>
            </form>
          )}

          {/* Password Form - Shown after email submission */}
          {showStandardLogin && emailSubmitted && (
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              {/* Email (confirmed) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email address
                </label>
                <div className="flex items-center gap-2 px-3 h-11 bg-gray-50 border border-gray-300 rounded-md">
                  <span className="flex-1 text-gray-900">{email}</span>
                  <Check className="h-4 w-4 text-green-600" />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEmailSubmitted(false);
                    setPassword("");
                    setError("");
                  }}
                  className="text-xs text-blue-600 hover:underline mt-1"
                >
                  Change email
                </button>
              </div>

              {/* Password Field - Only if not using magic link */}
              {!useMagicLink && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label
                      htmlFor="password"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => router.push('/auth/reset')}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full h-11 pr-10"
                      required={!useMagicLink}
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Magic Link Toggle */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="use-magic-link"
                  checked={useMagicLink}
                  onChange={(e) => setUseMagicLink(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <label htmlFor="use-magic-link" className="text-sm text-gray-700 cursor-pointer">
                  Send me a magic link instead
                </label>
              </div>

              {/* Error Message */}
              {error && (
                <div className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-md p-3">
                  {error}
                </div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isPasswordLoading || isEmailLoading}
                className="w-full h-11 text-white font-medium transition-all hover:shadow-lg"
                style={{
                  background: primaryColor 
                    ? `linear-gradient(135deg, ${primaryColor} 0%, ${primaryColor}dd 100%)`
                    : 'linear-gradient(135deg, #7c3aed 0%, #6366f1 100%)',
                }}
              >
                {(isPasswordLoading || isEmailLoading) ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {useMagicLink ? 'Sending link...' : 'Signing in...'}
                  </span>
                ) : (
                  <>
                    {useMagicLink ? (
                      <>
                        <Mail className="h-4 w-4 mr-2" />
                        Send Magic Link
                      </>
                    ) : (
                      'Sign In'
                    )}
                  </>
                )}
              </Button>
            </form>
          )}

          {/* SSO Login */}
          {showSSOLogin && (
            <div className={emailSubmitted ? "mt-6" : showStandardLogin ? "mt-6" : ""}>
              {(showStandardLogin || emailSubmitted) && (
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">Or continue with</span>
                  </div>
                </div>
              )}
              
              <div className={(showStandardLogin || emailSubmitted) ? "mt-6" : ""}>
                <Button
                  type="button"
                  onClick={handleSSOLogin}
                  disabled={isEmailLoading || isMicrosoftLoading || isPasswordLoading || !isAzureReady}
                  className="w-full h-11 bg-white border border-gray-300 hover:bg-gray-50 text-gray-900 font-medium"
                >
                  {!isAzureReady ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-gray-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Initializing {ssoProviderName} SSO...
                    </>
                  ) : isMicrosoftLoading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-gray-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Signing in with {ssoProviderName}...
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
                      Sign in with {ssoProviderName}
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* Sign Up Link */}
          <div className="text-center mt-6">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <button
                onClick={() => router.push('/auth/signup')}
                className="text-blue-600 hover:underline font-medium"
                style={{ color: primaryColor || '#7c3aed' }}
              >
                Sign up
              </button>
            </p>
          </div>

          {/* Powered by */}
          {(config.branding.show_powered_by !== false) && (
            <div className="text-center mt-4 pt-4 border-t border-gray-200">
              <p className="text-xs text-gray-600">
                Powered by{" "}
                <span className="font-semibold" style={{ color: primaryColor || '#7c3aed' }}>
                  SynteraIQ
                </span>
              </p>
            </div>
          )}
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

