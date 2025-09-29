"use client";

import { useMutateSignup } from "@/src/features/auth/api/useMutatesSignup";
import { PasswordStrengthMeter } from "@/src/features/auth/ui/PasswordStrengthMeter/PasswordStrengthMeter";
import { signupSchema, type SignupFormData } from "@/src/features/auth/utils/password-validation";
import { useAuth } from "@/src/providers/AuthContext";
import { authStorage } from "@/src/features/auth/utils/auth-storage";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Input } from "@synteraiq/design-system";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

export default function SignupPage() {
  // Determine if we're in development environment
  const isDev = process.env.NODE_ENV === 'development' || process.env.NEXT_PUBLIC_ENV === 'development';

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const router = useRouter();

  const { mutateAsync: signup, isPending: isSigningUp } = useMutateSignup();
  const { login } = useAuth();

  // Initialize form with react-hook-form and Zod validation
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    mode: "onChange",
  });

  // Watch password field for strength meter and company_name for slug generation
  const password = watch("password");
  const companyName = watch("company_name");
  const currentSlug = watch("slug");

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

  const onSubmit = async (data: SignupFormData) => {
    try {
      // Call signup API with required fields and optional company_name
      const signupPayload: any = {
        email: data.email,
        password: data.password,
        first_name: data.first_name,
        last_name: data.last_name,
      };

      // Only include company_name if it's provided
      if (data.company_name && data.company_name.trim()) {
        signupPayload.company_name = data.company_name;
      }

      const response = await signup(signupPayload);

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

        await login(data.email, data.password);

        toast.success("Registration successful");
      } else {
        throw new Error(response.message || "Registration failed");
      }
    } catch (err: any) {
      const errorMessage = err.message || "Registration failed";

      // Check if error indicates user already exists
      if (errorMessage.toLowerCase().includes('already exists') ||
        errorMessage.toLowerCase().includes('user with email') ||
        errorMessage.toLowerCase().includes('email already registered')) {

        toast.error("Account already exists. Redirecting to sign in...");

        // Redirect to signin with the email prefilled
        setTimeout(() => {
          router.push(`/auth/signin?email=${encodeURIComponent(data.email)}&message=account-exists`);
        }, 1500);

        return;
      }

      // Handle other errors normally
      setError("root", {
        message: errorMessage,
      });
      toast.error(typeof errorMessage === 'string' ? errorMessage : 'Registration failed');
    }
  };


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
                  <img
                    src="/GMRLogo.png"
                    alt="GMR Logo"
                    className="h-10 w-auto"
                  />
                  <div>
                    <h2 className="text-base font-semibold text-primary">AI Assistant Platform</h2>
                    <p className="text-[10px] text-muted-foreground">Secure • Intelligent • Enterprise-ready</p>
                  </div>
                </>
              )}
            </div>
            <h1 className="text-xl font-semibold text-gray-900">
              Sign Up
            </h1>
          </div>

          {/* Registration Form - Reduced spacing */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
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
                className={`w-full h-11 ${errors.email
                  ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                  : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  }`}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
              )}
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

            {/* Company Name Field */}
            <div>
              <label
                htmlFor="company_name"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Company Name <span className="text-gray-500 text-xs">(optional)</span>
              </label>
              <Input
                id="company_name"
                type="text"
                {...register("company_name")}
                placeholder="Enter your company name (optional)"
                data-testid="test-company-name-input"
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
            >
              {isSubmitting || isSigningUp ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing...
                </span>
              ) : (
                "Continue"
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

          {/* Sign In Link */}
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
          </div>

          {/* Powered by SynteraIQ - Inside the card */}
          <div className="text-center mt-4 pt-4 border-t border-gray-200">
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
