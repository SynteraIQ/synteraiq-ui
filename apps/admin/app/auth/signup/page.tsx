"use client";

import { useMutateSignup } from "@/src/features/platform/auth/api/useMutatesSignup";
import { PasswordStrengthMeter } from "@/src/features/platform/auth/ui/PasswordStrengthMeter/PasswordStrengthMeter";
import { signupSchema, type SignupFormData, emailSchema } from "@/src/features/platform/auth/utils/password-validation";
import { z } from "zod";
import { useAuth } from "@/src/features/platform/auth/providers/AuthContext";
import { authStorage } from "@/src/features/platform/auth/utils/auth-storage";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Input } from "@synteraiq/design-system";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { otpApiService } from "@/src/features/platform/auth/services/otp-api-service";
import { magicLinkApiService } from "@/src/features/platform/auth/services/magic-link-api-service";
import { fetchAuthMe } from "@/src/features/platform/auth/api/auth-api";
import Image from "next/image";
import imgSrc from "@/public/GMRLogo.png";
import {
  isAuthDevEnvironment,
  PRODUCTION_AUTH_PRODUCT_TITLE,
} from "@/src/features/platform/auth/utils/auth-ui-environment";

interface AzureUserDetails {
  email: string;
  first_name: string;
  last_name: string;
  azure_id: string;
  tenant_id: string;
  display_name: string;
  azure_token: string;
}

export default function SignupPage() {
  const isDev = isAuthDevEnvironment();
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [azureUserDetails, setAzureUserDetails] = useState<AzureUserDetails | null>(null);
  const [isAzureSignup, setIsAzureSignup] = useState(false);
  const [isMagicLinkSignup, setIsMagicLinkSignup] = useState(false);
  const [magicLinkSignupToken, setMagicLinkSignupToken] = useState<string | null>(null);
  const [tokenExpiryTime, setTokenExpiryTime] = useState<number | null>(null);
  const [showExpiryWarning, setShowExpiryWarning] = useState(false);
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [verifiedOtpCode, setVerifiedOtpCode] = useState<string | null>(null);

  const { mutateAsync: signup, isPending: isSigningUp } = useMutateSignup();
  const { login } = useAuth();

  // Create dynamic schema based on signup type
  const createSignupSchema = (isAzure: boolean) => {
    if (isAzure) {
      // Azure signup schema - no password required, company name required
      return z.object({
        email: emailSchema,
        first_name: z.string().min(1, "First name is required").max(50, "First name is too long"),
        last_name: z.string().min(1, "Last name is required").max(50, "Last name is too long"),
        company_name: z.string().min(1, "Company name is required").max(100, "Company name is too long"),
        slug: z.string().optional().or(z.literal("")),
      });
    } else {
      // Regular signup schema
      return signupSchema;
    }
  };

  // Initialize form with react-hook-form and Zod validation
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
    setError,
    reset,
  } = useForm<SignupFormData>({
    mode: "onChange",
  });

  // Watch password field for strength meter and company_name for slug generation
  const password = watch("password");
  const companyName = watch("company_name");
  const currentSlug = watch("slug");

  useEffect(() => {
    if (!isDev) {
      router.replace(
        `/auth/signin?message=${encodeURIComponent(
          "Self-service registration is not available. Please contact your administrator."
        )}`
      );
    }
  }, [isDev, router]);

  // Load Azure user details from sessionStorage and check OTP verification status
  // Also check for magic link signup
  useEffect(() => {
    if (!isDev) return;
    console.log('[Signup] Checking for authentication context...');
    
    // Check for magic link signup first
    const signupToken = sessionStorage.getItem('magic_link_signup_token');
    const magicEmail = sessionStorage.getItem('magic_link_email');
    const magicUserName = sessionStorage.getItem('magic_link_user_name');
    const tokenExpiry = sessionStorage.getItem('magic_link_token_expiry');
    
    if (signupToken && magicEmail) {
      // Check if signup token has expired
      if (tokenExpiry && Date.now() > parseInt(tokenExpiry)) {
        console.warn('[Signup] Signup token has expired, redirecting to signin');
        
        // Clear expired session data
        sessionStorage.removeItem('magic_link_signup_token');
        sessionStorage.removeItem('magic_link_email');
        sessionStorage.removeItem('magic_link_user_name');
        sessionStorage.removeItem('magic_link_token_expiry');
        
        toast.error('Registration link expired', {
          description: 'Your registration link has expired. Please request a new magic link.'
        });
        
        router.replace('/auth/signin?message=Your%20registration%20link%20has%20expired.%20Please%20request%20a%20new%20magic%20link.');
        return;
      }
      
      console.log('[Signup] Magic link signup detected with secure signup token');
      setIsMagicLinkSignup(true);
      setMagicLinkSignupToken(signupToken);
      
      // Store expiry time for countdown
      if (tokenExpiry) {
        setTokenExpiryTime(parseInt(tokenExpiry));
      }
      
      // Pre-fill form with magic link data
      setValue("email", magicEmail);
      
      if (magicUserName) {
        const nameParts = magicUserName.split(' ');
        setValue("first_name", nameParts[0] || '');
        setValue("last_name", nameParts.slice(1).join(' ') || '');
      }
      
      console.log('[Signup] Magic link data loaded');
      return; // Exit early to prevent checking Azure
    }
    
    // Check for Azure user details
    const azureUserData = sessionStorage.getItem('azure_user_details');
    console.log('[Signup] Checking for Azure user details...');
    
    if (azureUserData) {
      try {
        const userDetails: AzureUserDetails = JSON.parse(azureUserData);
        setAzureUserDetails(userDetails);
        setIsAzureSignup(true);
        
        // Check if OTP has been verified
        const otpVerified = sessionStorage.getItem('otp_verified');
        const verifiedCode = sessionStorage.getItem('verified_otp_code');
        
        console.log('[Signup] OTP verification status:', { otpVerified, verifiedCode });
        
        if (otpVerified === 'true' && verifiedCode) {
          setIsOtpVerified(true);
          setVerifiedOtpCode(verifiedCode);
          console.log('[Signup] OTP verification found - user can proceed with signup');
        } else {
          console.log('[Signup] No OTP verification found - redirecting to verify-otp');
          router.replace('/auth/verify-otp');
          return;
        }
        
        // Pre-fill form with Azure data
        setValue("email", userDetails.email);
        setValue("first_name", userDetails.first_name);
        setValue("last_name", userDetails.last_name);
        
        console.log('[Signup] Azure user details loaded:', userDetails);
        console.log('[Signup] isAzureSignup set to true');
      } catch (error) {
        console.error('[Signup] Failed to parse Azure user details:', error);
      }
    } else {
      console.log('[Signup] No special authentication context - regular signup');
    }
  }, [setValue, router, isDev]);

  // Auto-generate slug from company name
  const generateSlug = (companyName: string): string => {
    return companyName
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '') // Remove special characters except spaces and hyphens
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
      .replace(/^-|-$/g, ''); // Remove leading and trailing hyphens
  };

  // Auto-generate slug when company name changes (if slug is empty or auto-generated)
  useEffect(() => {
    if (companyName && companyName.trim()) {
      const newSlug = generateSlug(companyName);
      if (newSlug && newSlug !== currentSlug) {
        setValue("slug", newSlug, { shouldValidate: true });
      }
    } else if (!companyName) {
      // Clear slug if company name is empty
      setValue("slug", "", { shouldValidate: true });
    }
  }, [companyName]);

  // Monitor token expiry and show warning
  useEffect(() => {
    if (!isMagicLinkSignup || !tokenExpiryTime) return;

    const checkExpiry = () => {
      const timeLeft = tokenExpiryTime - Date.now();
      const minutesLeft = Math.floor(timeLeft / 60000);
      
      // Show warning when less than 3 minutes remaining
      if (minutesLeft <= 3 && minutesLeft > 0 && !showExpiryWarning) {
        setShowExpiryWarning(true);
        toast.warning('Registration link expiring soon', {
          description: `Please complete registration within ${minutesLeft} minute${minutesLeft !== 1 ? 's' : ''}.`,
          duration: 5000,
        });
      }
      
      // Token expired
      if (timeLeft <= 0) {
        console.warn('[Signup] Token expired during registration');
        sessionStorage.removeItem('magic_link_signup_token');
        sessionStorage.removeItem('magic_link_email');
        sessionStorage.removeItem('magic_link_user_name');
        sessionStorage.removeItem('magic_link_token_expiry');
        
        toast.error('Registration link expired');
        router.push('/auth/signin?message=Your%20registration%20link%20has%20expired.%20Please%20request%20a%20new%20magic%20link.');
      }
    };

    // Check immediately and then every 30 seconds
    checkExpiry();
    const interval = setInterval(checkExpiry, 30000);

    return () => clearInterval(interval);
  }, [isMagicLinkSignup, tokenExpiryTime, showExpiryWarning, router]);

  const onSubmit = async (data: SignupFormData) => {
    
    try {
      // Validate based on signup type
      if (isAzureSignup) {
        // For Azure signup, validate required fields manually
        if (!data.company_name || data.company_name.trim() === '') {
          setError('company_name', { message: 'Company name is required for Azure signup' });
          return;
        }
        if (!azureUserDetails) {
          setError('root', { message: 'Azure authentication data is missing' });
          return;
        }
      } else if (isMagicLinkSignup) {
        // For magic link signup, only validate name fields (no password required)
        if (!data.first_name || data.first_name.trim() === '') {
          setError('first_name', { message: 'First name is required' });
          return;
        }
        if (!data.last_name || data.last_name.trim() === '') {
          setError('last_name', { message: 'Last name is required' });
          return;
        }
        if (!magicLinkSignupToken) {
          setError('root', { message: 'Signup token is missing or expired. Please request a new magic link.' });
          return;
        }
      } else {
        // For regular signup, validate using Zod schema (requires password)
        try {
          signupSchema.parse(data);
        } catch (validationError: any) {
          console.error('[Signup] Validation failed:', validationError);
          // Set form errors from Zod validation
          if (validationError.errors) {
            validationError.errors.forEach((error: any) => {
              setError(error.path[0], { message: error.message });
            });
          }
          return;
        }
      }

      let response: any;
      
      if (isMagicLinkSignup && magicLinkSignupToken) {
        // Magic link signup - use the secure signup token (passwordless)
        const magicLinkSignupPayload = {
          token: magicLinkSignupToken,  // Use signup_token from verify endpoint
          first_name: data.first_name,
          last_name: data.last_name,
          company_name: data.company_name || undefined,
          slug: data.slug || undefined,
          // Password is intentionally not included for passwordless magic link signup
        };
        
        console.log('[Signup] Magic link passwordless signup with secure token:', { ...magicLinkSignupPayload, token: '***' });
        
        // Use the magic link API service for signup
        const magicLinkResponse = await magicLinkApiService.completeMagicLinkSignup(magicLinkSignupPayload);
        
        // Store tokens
        authStorage.setAccessToken(magicLinkResponse.access_token);
        authStorage.setRefreshToken(magicLinkResponse.refresh_token);
        
        // Store user data
        const userData = {
          user_id: magicLinkResponse.user.id,
          email: magicLinkResponse.user.email,
          first_name: magicLinkResponse.user.first_name,
          last_name: magicLinkResponse.user.last_name,
          account_id: magicLinkResponse.account.id,
          account_slug: magicLinkResponse.account.slug,
          account_name: magicLinkResponse.account.name,
          account_status: magicLinkResponse.account.status as 'trial' | 'active' | 'suspended',
          workspace_id: magicLinkResponse.workspace?.id,
          roles: magicLinkResponse.user.roles || [],
          permissions: magicLinkResponse.user.permissions || [],
        };
        authStorage.setCachedUser(userData);
        
        // Set account slug cookie
        document.cookie = `account_slug=${magicLinkResponse.account.slug}; path=/; max-age=31536000`;
        
        // Store IQ modules if present
        if (magicLinkResponse.iq_modules && 
            'modules' in magicLinkResponse.iq_modules && 
            'platform_features' in magicLinkResponse.iq_modules &&
            'metadata' in magicLinkResponse.iq_modules) {
          authStorage.setIQModules(magicLinkResponse.iq_modules as any);
        }
        
        // Clear magic link signup data from sessionStorage
        sessionStorage.removeItem('magic_link_signup_token');
        sessionStorage.removeItem('magic_link_email');
        sessionStorage.removeItem('magic_link_user_name');
        sessionStorage.removeItem('magic_link_token_expiry');
        
        // Normalize response format
        response = {
          success: true,
          data: {
            account: { slug: magicLinkResponse.account.slug },
            user: magicLinkResponse.user,
            user_permissions: magicLinkResponse.user.permissions || [],
            user_roles: magicLinkResponse.user.roles || [],
          },
          iq_modules: magicLinkResponse.iq_modules,
          message: 'Signup completed successfully with magic link',
        };
      } else if (isAzureSignup && azureUserDetails && isOtpVerified && verifiedOtpCode) {
        // Azure signup with OTP verification - use the signup-with-otp endpoint
        const azureSignupPayload = {
          email: data.email,
          first_name: data.first_name,
          last_name: data.last_name,
          company_name: data.company_name || '', // Required for Azure signup
          slug: data.slug || undefined, // Optional slug
          azure_token: azureUserDetails.azure_token,
          azure_id: azureUserDetails.azure_id,
          tenant_id: azureUserDetails.tenant_id,
          otp_code: verifiedOtpCode, // Include the verified OTP code
        };
        
        console.log('[Signup] Azure signup with OTP payload:', azureSignupPayload);
        
        // Use the OTP API service for Azure signup
        response = await otpApiService.signupWithOTP(azureSignupPayload);
        
        // Handle OTP service response
        if (response.success) {
          console.log('[Signup] Azure signup response:', response);
          
          // Store the tokens from signup response for immediate login
          if (response.access_token && response.refresh_token) {
            console.log('[Signup] Tokens provided in response - storing for immediate login');
            
            // Store tokens in auth storage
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
              roles: response.user.roles,
              permissions: response.user.permissions,
            };
            authStorage.setCachedUser(userData);
            
            // Set account slug cookie for routing
            document.cookie = `account_slug=${response.account.slug}; path=/; max-age=31536000`;
            
            // console.log('[Signup] User authentication data stored successfully');
            // console.log('[Signup] Stored user data:', userData);
            // console.log('[Signup] Access token stored:', !!response.access_token);
            // console.log('[Signup] Refresh token stored:', !!response.refresh_token);
            
            // // Skip fetching user profile since we already have complete data from signup
            // // This prevents duplicate API calls - the signup response already contains all needed data
            // console.log('[Signup] Skipping profile fetch - using signup response data to avoid duplicate API calls');
            
            // // Only fetch IQ modules if not included in signup response
            // if (response.iq_modules) {
            //   console.log('[Signup] IQ modules found in signup response, storing:', response.iq_modules);
            //   authStorage.setIQModules(response.iq_modules);
            // } else {
            //   // Fetch IQ modules separately if not in signup response
            //   console.log('[Signup] IQ modules not in signup response, fetching separately...');
            //   try {
            //     const iqResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'}/auth/iq-modules`, {
            //       method: 'GET',
            //       headers: {
            //         'Authorization': `Bearer ${response.access_token}`,
            //         'Content-Type': 'application/json',
            //       },
            //     });
                
            //     if (iqResponse.ok) {
            //       const iqData = await iqResponse.json();
            //       console.log('[Signup] IQ modules fetched successfully:', iqData);
            //       authStorage.setIQModules(iqData.data || iqData);
            //     } else {
            //       console.warn('[Signup] Failed to fetch IQ modules:', iqResponse.status);
            //     }
            //   } catch (iqError) {
            //     console.warn('[Signup] Error fetching IQ modules:', iqError);
            //   }
            // }
          } else {
            console.error('[Signup] No tokens provided in response - this should not happen');
            throw new Error('Authentication tokens not provided by server');
          }
          
          // Normalize response format to match regular signup response
          const normalizedResponse = {
            success: true,
            data: {
              account: { slug: response.account.slug },
              user: response.user,
              user_permissions: response.user.permissions || [],
              user_roles: response.user.roles || [],
            },
            iq_modules: response.iq_modules,
            message: response.message,
          };
          
          // Replace response with normalized version
          response = normalizedResponse;
        }
      } else {
        // Regular signup with password
        const regularSignupPayload: any = {
          email: data.email,
          password: data.password,
          first_name: data.first_name,
          last_name: data.last_name,
        };

        // Only include company_name if it's provided for regular signup
        if (data.company_name && data.company_name.trim()) {
          regularSignupPayload.company_name = data.company_name;
        }
        
        console.log('[Signup] Regular signup payload:', regularSignupPayload);
        
        // Use the regular signup mutation
        response = await signup(regularSignupPayload);
      }

      if (response.success && response.data.account.slug) {
        // Store IQ modules if present in signup response
        if (response.iq_modules) {
          console.log("Signup - IQ modules received:", response.iq_modules);
          authStorage.setIQModules(response.iq_modules);
        }

        // Check if user has proper permissions
        const userPermissions = response.data.user_permissions || [];
        console.log("Signup - User permissions:", userPermissions);

        const hasWritePermissions = userPermissions.some((p: string) =>
          p.includes('.create') ||
          p.includes('.update') ||
          p.includes('.delete') ||
          p.includes('.approve')
        );

        if (!hasWritePermissions && response.data.user_roles?.includes('account_admin')) {
          console.warn("WARNING: Account admin created but no write permissions assigned by backend!");
          console.warn("Backend should include permissions like: capex.create, capex.update, finance.approve, etc.");
        }
        
        // Handle login differently for Azure/Magic Link vs regular signup
        if (isAzureSignup || isMagicLinkSignup) {
          // Azure and Magic Link users are already authenticated with stored tokens
          console.log(`[Signup] ${isAzureSignup ? 'Azure' : 'Magic Link'} user already authenticated with stored tokens`);
          
          // Clear signup session data
          if (isAzureSignup) {
            sessionStorage.removeItem('azure_user_details');
            sessionStorage.removeItem('otp_verified');
            sessionStorage.removeItem('verified_otp_code');
            sessionStorage.removeItem('otp_sent_time');
          }
          // Magic link data already cleared in the magic link signup flow
          
          // Trigger a page reload to reinitialize auth context with new user data
          console.log('[Signup] Triggering auth context refresh...');
          toast.success("Registration successful! Redirecting to dashboard...");
          
          // Use window.location.href for a full page reload to ensure auth context is refreshed
          setTimeout(() => {
            window.location.href = `/${response.data.account.slug}`;
          }, 1000);
          return; // Exit early to prevent the regular redirect
        } else {
          // Regular users need to login with email/password
          await login(data.email, data.password);
        }
        
        toast.success("Registration successful");
        
        // Small delay to ensure authentication state is set before redirect
        setTimeout(() => {
          router.push(`/${response.data.account.slug}`);
        }, 100);
      } else {
        throw new Error(response.message || "Registration failed");
      }
    } catch (err: any) {
      const errorMessage = err.message || "Registration failed";
      console.error('[Signup] Registration error:', err);

      // Handle network errors first
      if (err.code === 'NETWORK_ERROR' || err.isNetworkError) {
        setError("root", {
          message: "Network error. Please check your internet connection and try again.",
        });
        toast.error('Connection failed', {
          description: 'Unable to reach the server. Please check your internet connection.'
        });
        return;
      }

      // Handle magic link specific errors
      if (isMagicLinkSignup) {
        if (err.code === 'TOKEN_EXPIRED' || err.code === 'SIGNUP_TOKEN_EXPIRED') {
          setError("root", {
            message: "Your registration session has expired. Please request a new magic link to continue.",
          });
          toast.error('Session expired', {
            description: 'Your registration link has expired. Request a new magic link to continue.'
          });
          
          // Clear expired magic link data
          sessionStorage.removeItem('magic_link_signup_token');
          sessionStorage.removeItem('magic_link_email');
          sessionStorage.removeItem('magic_link_user_name');
          sessionStorage.removeItem('magic_link_token_expiry');
          
          setTimeout(() => {
            router.push('/auth/signin');
          }, 3000);
          return;
        } else if (err.code === 'TOKEN_ALREADY_USED') {
          setError("root", {
            message: "This signup token has already been used. Please request a new magic link.",
          });
          toast.error('Token already used', {
            description: 'This registration session has been consumed.'
          });
          
          setTimeout(() => {
            router.push('/auth/signin');
          }, 3000);
          return;
        } else if (err.code === 'TOKEN_NOT_FOUND' || err.statusCode === 404) {
          setError("root", {
            message: "Invalid signup token. Please request a new magic link.",
          });
          toast.error('Invalid token', {
            description: 'Your registration session is invalid.'
          });
          
          setTimeout(() => {
            router.push('/auth/signin');
          }, 3000);
          return;
        }
      }

      // Check if error indicates user already exists
      if (errorMessage.toLowerCase().includes('already exists') ||
        errorMessage.toLowerCase().includes('user with email') ||
        errorMessage.toLowerCase().includes('email already registered') ||
        err.code === 'USER_ALREADY_EXISTS') {

        setError("root", {
          message: "An account with this email already exists. Please sign in instead.",
        });
        toast.error("Account already exists", {
          description: "Redirecting to sign in..."
        });

        // Clear any magic link session data
        if (isMagicLinkSignup) {
          sessionStorage.removeItem('magic_link_signup_token');
          sessionStorage.removeItem('magic_link_email');
          sessionStorage.removeItem('magic_link_user_name');
          sessionStorage.removeItem('magic_link_token_expiry');
        }

        // Redirect to signin with the email prefilled
        setTimeout(() => {
          router.push(`/auth/signin?email=${encodeURIComponent(data.email)}&message=account-exists`);
        }, 2000);

        return;
      }

      // Handle validation errors
      if (err.statusCode === 400 || err.code === 'VALIDATION_ERROR') {
        setError("root", {
          message: err.message || "Invalid data provided. Please check your information and try again.",
        });
        toast.error('Validation error', {
          description: err.message || 'Please check your information'
        });
        return;
      }

      // Handle server errors
      if (err.statusCode >= 500) {
        setError("root", {
          message: "Server error occurred. Please try again later or contact support if the issue persists.",
        });
        toast.error('Server error', {
          description: 'Our servers are experiencing issues. Please try again later.'
        });
        return;
      }

      // Handle other errors
      setError("root", {
        message: errorMessage,
      });
      toast.error(typeof errorMessage === 'string' ? errorMessage : 'Registration failed');
    }
  };

  if (!isDev) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <p className="text-sm text-muted-foreground">Redirecting to sign in…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Main Card - Reduced padding */}
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-6">
          {/* Header/Branding - Reduced margin */}
          <div className="text-center mb-4">
            <div className="flex flex-col items-center justify-center mb-3 space-y-2">
              {isDev ? (
                /* Dev Environment - SynteraIQ Branding */
                <>
                  <div className="text-3xl font-bold">
                    <span className="text-gray-900">syntera</span><span className="text-primary">iq</span>
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-primary">AI Assistant Platform</h2>
                    <p className="text-[10px] text-muted-foreground">Development Environment</p>
                  </div>
                </>
              ) : (
                /* Production - GMR Branding */
                <>
                    <Image
                      src={imgSrc}
                    alt="GMR Logo"
                    className="h-10 w-auto"
                  />
                  <div>
                    <h2 className="text-base font-semibold text-primary">{PRODUCTION_AUTH_PRODUCT_TITLE}</h2>
                    <p className="text-[10px] text-muted-foreground">Secure • Intelligent • Enterprise-ready</p>
                  </div>
                </>
              )}
            </div>
            <h1 className="text-xl font-semibold text-gray-900">
              {isAzureSignup || isMagicLinkSignup ? "Complete Registration" : "Sign Up"}
            </h1>
            {(isAzureSignup || isMagicLinkSignup) && (
              <>
                <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-green-800">
                        <strong>Email Verified:</strong> {isAzureSignup 
                          ? "Your Azure account and email have been verified. Please provide your company name to complete registration."
                          : "Your email has been verified. Please complete your registration below."}
                      </p>
                    </div>
                  </div>
                </div>
                
                {/* Expiry Warning for Magic Link */}
                {isMagicLinkSignup && showExpiryWarning && tokenExpiryTime && (
                  <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <p className="text-sm text-yellow-800">
                          <strong>Hurry!</strong> Your registration link expires in {Math.floor((tokenExpiryTime - Date.now()) / 60000)} minute(s). Please complete registration soon.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Registration Form - Reduced spacing */}
          <form onSubmit={handleSubmit(onSubmit, (errors) => {
            console.log('[Signup] Form validation errors:', errors);
          })} className="space-y-3">
            {/* Name Fields */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="first_name"
                  className="block text-xs font-medium text-gray-700 mb-1"
                >
                  First Name*
                </label>
                <Input
                  id="first_name"
                  type="text"
                  {...register("first_name")}
                  placeholder="First name"
                  data-testid="test-first-name-input"
                  className={`w-full h-9 ${errors.first_name
                    ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                    : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    }`}
                />
                {errors.first_name && (
                  <p className="mt-1 text-xs text-red-600">{errors.first_name.message}</p>
                )}
              </div>
              <div>
                <label
                  htmlFor="last_name"
                  className="block text-xs font-medium text-gray-700 mb-1"
                >
                  Last Name*
                </label>
                <Input
                  id="last_name"
                  type="text"
                  {...register("last_name")}
                  placeholder="Last name"
                  data-testid="test-last-name-input"
                  className={`w-full h-9 ${errors.last_name
                    ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                    : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    }`}
                />
                {errors.last_name && (
                  <p className="mt-1 text-xs text-red-600">{errors.last_name.message}</p>
                )}
              </div>
            </div>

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
                {...register("email")}
                placeholder="Enter your email"
                  data-testid="test-email-input"
                  disabled={isAzureSignup}
                  className={`w-full h-11 ${isAzureSignup ? "bg-gray-100 cursor-not-allowed" : ""} ${errors.email
                  ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                  : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  }`}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
              )}
            </div>

            {/* Password Field - Hidden for Azure and Magic Link signup */}
            {!isAzureSignup && !isMagicLinkSignup && (
            <>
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
                    {...register("password")}
                    placeholder="Create a strong password"
                    data-testid="test-password-input"
                    className={`w-full h-9 pr-10 ${errors.password
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                      : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                      }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    data-testid="test-password-toggle-button"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
                )}
                {/* Password Strength Meter */}
                {password && (
                  <div className="mt-3">
                    <PasswordStrengthMeter password={password} />
                  </div>
                )}
              </div>

              {/* Confirm Password Field */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Confirm Password*
                </label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    {...register("confirmPassword")}
                    placeholder="Re-enter your password"
                    data-testid="test-confirm-password-input"
                    className={`w-full h-9 pr-10 ${errors.confirmPassword
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                      : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                      }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    data-testid="test-confirm-password-toggle-button"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="mt-1 text-xs text-red-600">{errors.confirmPassword.message}</p>
                )}
              </div>
            </>
            )}

            {/* Company Name Field */}
            <div>
              <label
                htmlFor="company_name"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Company Name {isAzureSignup ? "*" : <span className="text-gray-500 text-xs">(optional)</span>}
              </label>
              <Input
                id="company_name"
                type="text"
                {...register("company_name")}
                placeholder="Enter your company name"
                className={`w-full h-11 ${errors.company_name
                  ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                  : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  }`}
              />
              {errors.company_name && (
                <p className="mt-1 text-xs text-red-600">{errors.company_name.message}</p>
              )}
            </div>

            {/* Slug Field - Only show if company name is provided */}
            {companyName && companyName.trim() && (
              <div>
                <label
                  htmlFor="slug"
                  className="block text-xs font-medium text-gray-700 mb-1"
                >
                  Company Slug <span className="text-gray-500 text-xs">(auto-generated)</span>
                </label>
                <Input
                  id="slug"
                  type="text"
                  {...register("slug")}
                  placeholder="company-slug (auto-generated from company name)"
                  data-testid="test-slug-input"
                  className={`w-full h-9 ${errors.slug
                    ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                    : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    }`}
                />
                {errors.slug && (
                  <p className="mt-1 text-xs text-red-600">{errors.slug.message}</p>
                )}
                <p className="mt-1 text-xs text-gray-500">
                  This will be used in your account URL: synteraiq.com/{currentSlug || '[slug]'}
                </p>
              </div>
            )}

            {/* Root Error Message */}
            {errors.root && (
              <div className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-md p-3" data-testid="test-error-message">
                {errors.root.message}
              </div>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isSubmitting || isSigningUp}
              data-testid="test-create-account-button"
              className="w-full h-9 bg-blue-600 hover:bg-blue-700 text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={() => console.log('[Signup] Button clicked!', { isAzureSignup, isSubmitting, isSigningUp })}
            >
              {isSubmitting || isSigningUp ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {isAzureSignup ? "Completing Registration..." : "Processing..."}
                </span>
              ) : (
                isAzureSignup ? "Complete Registration" : "Continue"
              )}
            </Button>
          </form>


          {/* Terms and Privacy */}
          <div className="text-center mt-3">
            <p className="text-xs text-gray-600">
              By creating an account, you agree to our{" "}
              <Link
                href="/terms"
                className="text-blue-600 hover:text-blue-700 hover:underline"
              >
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="text-blue-600 hover:text-blue-700 hover:underline"
              >
                Privacy Policy
              </Link>
            </p>
          </div>

          {/* Sign In Link 
          <div className="text-center mt-3">
            <span className="text-sm text-gray-600">
              Already have an account?{" "}
            </span>
            <Link
              href="/auth/signin"
              data-testid="test-signin-link"
              className="text-sm text-blue-600 hover:text-blue-700 hover:underline font-medium"
            >
              Sign in
            </Link>
          </div>*/}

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
