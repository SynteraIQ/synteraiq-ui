"use client";

import React, { useEffect, useState, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Button, Input } from "@synteraiq/design-system";
import { Eye, EyeOff, CheckCircle, XCircle, Loader2, Mail } from "lucide-react";
import { magicLinkApiService, type VerifyMagicLinkExistingUserResponse, type VerifyMagicLinkNewUserResponse } from "@/src/features/platform/auth/services/magic-link-api-service";
import { authStorage } from "@/src/features/platform/auth/utils/auth-storage";
import { toast } from "sonner";
import Image from "next/image";
import imgSrc from "@/public/GMRLogo.png";
import {
  isAuthDevEnvironment,
  PRODUCTION_AUTH_PRODUCT_TITLE,
} from "@/src/features/platform/auth/utils/auth-ui-environment";

type VerificationStatus = 'verifying' | 'success' | 'registration' | 'error';

function MagicLinkVerifyContent() {
  const isDev = isAuthDevEnvironment();
  const searchParams = useSearchParams();
  const router = useRouter();
  
  // Use ref to ensure we only call verify once
  const hasVerified = useRef(false);
  
  const [status, setStatus] = useState<VerificationStatus>('verifying');
  const [message, setMessage] = useState('Verifying your magic link...');
  
  // Registration form state
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [slug, setSlug] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    const magicToken = searchParams.get('token');

    if (!magicToken) {
      setStatus('error');
      setMessage('Invalid magic link. Please request a new one.');
      return;
    }

    // Check sessionStorage to prevent duplicate calls across component remounts
    const verificationKey = `magic_link_verified_${magicToken}`;
    const alreadyVerified = sessionStorage.getItem(verificationKey);
    
    if (alreadyVerified || hasVerified.current) {
      console.log('[Magic Link] Already verified, skipping duplicate call');
      return;
    }

    // Mark as verified in both ref and sessionStorage
    hasVerified.current = true;
    sessionStorage.setItem(verificationKey, 'true');
    
    console.log('[Magic Link] Verifying token (first call)');
    verifyToken(magicToken);
    
    // Cleanup function to remove verification flag after component unmounts
    return () => {
      // Don't remove immediately - keep it for a short time to prevent duplicate calls
      setTimeout(() => {
        sessionStorage.removeItem(verificationKey);
      }, 5000);
    };
  }, [searchParams]);

  const verifyToken = async (magicToken: string) => {
    try {
      const response = await magicLinkApiService.verifyMagicLink({ 
        token: magicToken 
      });

      if (response.user_exists) {
        // Existing user - store tokens and redirect
        const existingUserResponse = response as VerifyMagicLinkExistingUserResponse;
        
        // Store authentication tokens
        authStorage.setAccessToken(existingUserResponse.access_token);
        authStorage.setRefreshToken(existingUserResponse.refresh_token);
        
        // Store user data
        const userData = {
          user_id: existingUserResponse.user.id,
          email: existingUserResponse.user.email,
          first_name: existingUserResponse.user.first_name,
          last_name: existingUserResponse.user.last_name,
          account_id: existingUserResponse.account.id,
          account_slug: existingUserResponse.account.slug,
          account_name: existingUserResponse.account.name,
          account_status: existingUserResponse.account.status as 'trial' | 'active' | 'suspended',
          workspace_id: existingUserResponse.workspace?.id,
          roles: existingUserResponse.user.roles || [],
          permissions: existingUserResponse.user.permissions || [],
        };
        authStorage.setCachedUser(userData);
        
        // Set account slug cookie for routing
        document.cookie = `account_slug=${existingUserResponse.account.slug}; path=/; max-age=31536000`;
        
        // Store IQ modules if present (with proper structure)
        if (existingUserResponse.iq_modules && 
            'modules' in existingUserResponse.iq_modules && 
            'platform_features' in existingUserResponse.iq_modules &&
            'metadata' in existingUserResponse.iq_modules) {
          authStorage.setIQModules(existingUserResponse.iq_modules as any);
        }
        
        console.log('[Magic Link] User authenticated successfully:', userData);
        
        setStatus('success');
        setMessage('Successfully authenticated! Redirecting to dashboard...');
        
        // Redirect to dashboard or specified path
        const redirectPath = existingUserResponse.redirect_path || `/${existingUserResponse.account.slug}`;
        setTimeout(() => {
          window.location.href = redirectPath; // Use full page reload to reinitialize auth context
        }, 1000);
        
      } else {
        const newUserResponse = response as VerifyMagicLinkNewUserResponse;

        if (!isDev) {
          setStatus("error");
          setMessage(
            "No account was found for this email. Please contact your administrator to request access."
          );
          return;
        }

        // New user (dev) — redirect to signup with signup token
        console.log(
          "[Magic Link] New user registration required, redirecting to signup:",
          newUserResponse.email
        );
        console.log(
          "[Magic Link] Signup token expires in:",
          newUserResponse.expires_in_minutes,
          "minutes"
        );

        sessionStorage.setItem("magic_link_signup_token", newUserResponse.signup_token);
        sessionStorage.setItem("magic_link_email", newUserResponse.email);
        sessionStorage.setItem(
          "magic_link_token_expiry",
          String(Date.now() + newUserResponse.expires_in_minutes * 60 * 1000)
        );

        if (newUserResponse.user_name) {
          sessionStorage.setItem("magic_link_user_name", newUserResponse.user_name);
        }

        setStatus("success");
        setMessage("Email verified! Redirecting to complete registration...");

        setTimeout(() => {
          router.push("/auth/signup?source=magic-link");
        }, 1000);
      }
    } catch (error: any) {
      console.error('[Magic Link] Verification failed:', error);
      setStatus('error');
      
      // Handle network errors first
      if (error.code === 'NETWORK_ERROR' || error.isNetworkError) {
        setMessage('Network error. Please check your internet connection and try again.');
        toast.error('Connection failed', {
          description: 'Unable to reach the server. Please check your internet connection.'
        });
      }
      // Handle specific error codes with user-friendly messages
      else if (error.code === 'TOKEN_EXPIRED') {
        setMessage('This magic link has expired. Magic links are valid for 15 minutes. Please request a new one.');
        toast.error('Link expired', {
          description: 'Magic links expire after 15 minutes for security.'
        });
      } else if (error.code === 'TOKEN_ALREADY_USED') {
        setMessage('This magic link has already been used. For security, each link can only be used once. Please request a new one.');
        toast.error('Link already used', {
          description: 'This link has been consumed. Request a new magic link to continue.'
        });
      } else if (error.code === 'TOKEN_NOT_FOUND' || error.statusCode === 404) {
        setMessage('Invalid magic link. This link may have expired or is incorrect. Please request a new one.');
        toast.error('Invalid link');
      } else if (error.statusCode === 400) {
        setMessage('Invalid magic link token. Please request a new magic link from the sign-in page.');
      } else if (error.statusCode >= 500) {
        setMessage('Server error occurred while verifying your magic link. Please try again or contact support.');
        toast.error('Server error', {
          description: 'Our servers are experiencing issues. Please try again.'
        });
      } else {
        setMessage(error.message || 'Magic link verification failed. Please try again or request a new magic link.');
      }
    }
  };

  // Auto-generate slug from company name
  const generateSlug = (companyName: string): string => {
    return companyName
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  };

  useEffect(() => {
    if (companyName && companyName.trim()) {
      const newSlug = generateSlug(companyName);
      if (newSlug && newSlug !== slug) {
        setSlug(newSlug);
      }
    } else if (!companyName) {
      setSlug('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyName]); // slug intentionally not in deps to avoid infinite loop

  const handleRegistrationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError('');

    try {
      // Validate required fields
      if (!firstName.trim() || !lastName.trim()) {
        setFormError('First name and last name are required');
        setIsSubmitting(false);
        return;
      }

      // Complete signup
      const response = await magicLinkApiService.completeMagicLinkSignup({
        token,
        first_name: firstName,
        last_name: lastName,
        password: password || undefined,
        company_name: companyName || undefined,
        slug: slug || undefined,
      });

      // Store authentication tokens
      authStorage.setAccessToken(response.access_token);
      authStorage.setRefreshToken(response.refresh_token);
      
      // Store user data
      const userData = {
        user_id: response.user.id,
        email: response.user.email,
        first_name: response.user.first_name,
        last_name: response.user.last_name,
        account_id: response.account.id,
        account_slug: response.account.slug,
        account_name: response.account.name,
        account_status: response.account.status as 'trial' | 'active' | 'suspended',
        workspace_id: response.workspace?.id,
        roles: response.user.roles || [],
        permissions: response.user.permissions || [],
      };
      authStorage.setCachedUser(userData);
      
      // Set account slug cookie
      document.cookie = `account_slug=${response.account.slug}; path=/; max-age=31536000`;
      
      // Store IQ modules if present (with proper structure)
      if (response.iq_modules && 
          'modules' in response.iq_modules && 
          'platform_features' in response.iq_modules &&
          'metadata' in response.iq_modules) {
        authStorage.setIQModules(response.iq_modules as any);
      }

      console.log('[Magic Link] Registration completed successfully:', userData);
      
      toast.success('Welcome to SynteraIQ!');
      
      // Redirect to dashboard
      setTimeout(() => {
        window.location.href = `/${response.account.slug}`; // Full page reload
      }, 1000);
      
    } catch (error: any) {
      console.error('[Magic Link] Registration failed:', error);
      
      if (error.code === 'USER_ALREADY_EXISTS') {
        setFormError('An account with this email already exists. Please sign in instead.');
        setTimeout(() => {
          router.push(`/auth/signin?email=${encodeURIComponent(email)}`);
        }, 2000);
      } else if (error.code === 'TOKEN_ALREADY_USED') {
        setFormError('This magic link has already been used. Please request a new one.');
      } else {
        setFormError(error.message || 'Registration failed. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Verification/Success/Error states
  if (status !== 'registration') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-8">
            <div className="text-center">
              {/* Status Icon */}
              <div className="mb-6">
                {status === 'verifying' && (
                  <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
                )}
                {status === 'success' && (
                  <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
                )}
                {status === 'error' && (
                  <XCircle className="h-16 w-16 text-red-500 mx-auto" />
                )}
              </div>

              {/* Message */}
              <h2 className="text-xl font-semibold text-gray-900 mb-3">
                {status === 'verifying' && 'Verifying Magic Link'}
                {status === 'success' && 'Authentication Successful'}
                {status === 'error' && 'Verification Failed'}
              </h2>
              <p className={`text-sm mb-4 ${status === 'error' ? 'text-red-600' : 'text-gray-600'}`}>
                {message}
              </p>

              {/* Progress indicators for verifying state */}
              {status === 'verifying' && (
                <div className="flex items-center justify-center space-x-1 text-gray-400">
                  <div className="animate-pulse">●</div>
                  <div className="animate-pulse" style={{ animationDelay: '0.2s' }}>●</div>
                  <div className="animate-pulse" style={{ animationDelay: '0.4s' }}>●</div>
                </div>
              )}

              {/* Back to login button for error state */}
              {status === 'error' && (
                <div className="space-y-2 mt-4">
                  <Button
                    onClick={() => router.push('/auth/signin')}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                  >
                    Request New Magic Link
                  </Button>
                  <p className="text-xs text-gray-500">
                    You'll be redirected to the sign-in page to request a fresh link
                  </p>
                </div>
              )}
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

  // Registration Form
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-8">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="flex flex-col items-center justify-center mb-4 space-y-3">
              {isDev ? (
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
              Complete Your Registration
            </h1>
            
            {/* Email verified badge */}
            <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center justify-center">
                <Mail className="h-5 w-5 text-green-500 mr-2" />
                <p className="text-sm text-green-800">
                  <strong>Email Verified:</strong> {email}
                </p>
              </div>
            </div>
          </div>

          {/* Registration Form */}
          <form onSubmit={handleRegistrationSubmit} className="space-y-4">
            {/* Name Fields */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="first_name" className="block text-sm font-medium text-gray-700 mb-2">
                  First Name*
                </label>
                <Input
                  id="first_name"
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="First name"
                  required
                  className="w-full h-11"
                />
              </div>
              <div>
                <label htmlFor="last_name" className="block text-sm font-medium text-gray-700 mb-2">
                  Last Name*
                </label>
                <Input
                  id="last_name"
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Last name"
                  required
                  className="w-full h-11"
                />
              </div>
            </div>

            {/* Company Name Field */}
            <div>
              <label htmlFor="company_name" className="block text-sm font-medium text-gray-700 mb-2">
                Company Name <span className="text-gray-500 text-xs">(optional)</span>
              </label>
              <Input
                id="company_name"
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Enter your company name"
                className="w-full h-11"
              />
              <p className="mt-1 text-xs text-gray-500">
                Auto-generated from email if not provided
              </p>
            </div>

            {/* Slug Field - Only show if company name is provided */}
            {companyName && companyName.trim() && (
              <div>
                <label htmlFor="slug" className="block text-sm font-medium text-gray-700 mb-2">
                  Company Slug <span className="text-gray-500 text-xs">(auto-generated)</span>
                </label>
                <Input
                  id="slug"
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="company-slug"
                  className="w-full h-11"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Your account URL: synteraiq.com/{slug || '[slug]'}
                </p>
              </div>
            )}

            {/* Password Field (Optional) */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password <span className="text-gray-500 text-xs">(optional)</span>
              </label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Leave blank for passwordless login"
                  minLength={8}
                  className="w-full h-11 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Set a password if you want to use password login in addition to magic links
              </p>
            </div>

            {/* Error Message */}
            {formError && (
              <div className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-md p-3">
                {formError}
              </div>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-medium"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center">
                  <Loader2 className="animate-spin -ml-1 mr-3 h-5 w-5" />
                  Creating account...
                </span>
              ) : (
                'Complete Registration'
              )}
            </Button>
          </form>

          {/* Terms and Privacy */}
          <div className="text-center mt-4">
            <p className="text-xs text-gray-600">
              By creating an account, you agree to our{" "}
              <a href="/terms" className="text-blue-600 hover:underline">
                Terms of Service
              </a>{" "}
              and{" "}
              <a href="/privacy" className="text-blue-600 hover:underline">
                Privacy Policy
              </a>
            </p>
          </div>

          {isDev && (
            <div className="text-center mt-4 pt-4 border-t border-gray-200">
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

export default function MagicLinkVerifyPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <MagicLinkVerifyContent />
    </Suspense>
  );
}

