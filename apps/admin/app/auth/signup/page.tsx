"use client";

import { useMutateSignup } from "@/src/features/platform/auth/api/useMutatesSignup";
import type { SignupRequest } from "@/src/features/platform/auth/model/types";
import { PasswordStrengthMeter } from "@/src/features/platform/auth/ui/PasswordStrengthMeter/PasswordStrengthMeter";
import { signupSchema, type SignupFormData } from "@/src/features/platform/auth/utils/password-validation";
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
import {
  isAuthDevEnvironment,
  AUTH_PRODUCT_TITLE,
} from "@/src/features/platform/auth/utils/auth-ui-environment";
import Image from "next/image";
import gmrLogo from "@/public/GMRLogo.png";

export default function SignupPage() {
  const isDev = isAuthDevEnvironment();
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { mutateAsync: signup, isPending: isSigningUp } = useMutateSignup();
  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<SignupFormData>({
    mode: "onChange",
    resolver: zodResolver(signupSchema),
  });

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

  const generateSlug = (name: string): string => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
  };

  useEffect(() => {
    if (companyName && companyName.trim()) {
      const newSlug = generateSlug(companyName);
      if (newSlug && newSlug !== currentSlug) {
        setValue("slug", newSlug, { shouldValidate: true });
      }
    } else if (!companyName) {
      setValue("slug", "", { shouldValidate: true });
    }
  }, [companyName, currentSlug, setValue]);

  const onSubmit = async (data: SignupFormData) => {
    try {
      const payload: SignupRequest = {
        email: data.email,
        password: data.password,
        first_name: data.first_name,
        last_name: data.last_name,
      };
      if (data.company_name?.trim()) {
        payload.company_name = data.company_name;
      }
      if (data.slug?.trim()) {
        payload.slug = data.slug;
      }

      const response = await signup(payload);

      if (response.success && response.data.account.slug) {
        if (response.iq_modules) {
          authStorage.setIQModules(response.iq_modules);
        }

        await login(data.email, data.password);
        toast.success("Registration successful");
        setTimeout(() => {
          router.push(`/${response.data.account.slug}`);
        }, 100);
      } else {
        throw new Error(response.message || "Registration failed");
      }
    } catch (err: unknown) {
      const e = err as { message?: string; code?: string; statusCode?: number };
      const errorMessage = e.message || "Registration failed";
      console.error("[Signup] Registration error:", err);

      if (e.code === "NETWORK_ERROR" || (e as { isNetworkError?: boolean }).isNetworkError) {
        setError("root", {
          message: "Network error. Please check your internet connection and try again.",
        });
        toast.error("Connection failed", {
          description: "Unable to reach the server. Please check your internet connection.",
        });
        return;
      }

      if (
        errorMessage.toLowerCase().includes("already exists") ||
        errorMessage.toLowerCase().includes("user with email") ||
        errorMessage.toLowerCase().includes("email already registered") ||
        e.code === "USER_ALREADY_EXISTS"
      ) {
        setError("root", {
          message: "An account with this email already exists. Please sign in instead.",
        });
        toast.error("Account already exists", { description: "Redirecting to sign in..." });
        setTimeout(() => {
          router.push(`/auth/signin?email=${encodeURIComponent(data.email)}&message=account-exists`);
        }, 2000);
        return;
      }

      if (e.statusCode === 400 || e.code === "VALIDATION_ERROR") {
        setError("root", {
          message: e.message || "Invalid data provided. Please check your information and try again.",
        });
        toast.error("Validation error", { description: e.message || "Please check your information" });
        return;
      }

      if (e.statusCode !== undefined && e.statusCode >= 500) {
        setError("root", {
          message: "Server error occurred. Please try again later or contact support if the issue persists.",
        });
        toast.error("Server error", {
          description: "Our servers are experiencing issues. Please try again later.",
        });
        return;
      }

      setError("root", { message: errorMessage });
      toast.error(typeof errorMessage === "string" ? errorMessage : "Registration failed");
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
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-6">
          <div className="text-center mb-4">
            <div className="flex flex-col items-center justify-center mb-3 space-y-2">
              <Image
                src={gmrLogo}
                alt="GMR Group"
                className="h-12 w-auto"
                priority
              />
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-gray-900">{AUTH_PRODUCT_TITLE}</h2>
                <p className="text-[10px] text-muted-foreground">
                  {isDev ? 'Development • Create your account' : 'Create your account'}
                </p>
              </div>
            </div>
            <h1 className="text-xl font-semibold text-gray-900">Sign Up</h1>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit, (formErrors) => {
              console.log("[Signup] Form validation errors:", formErrors);
            })}
            className="space-y-3"
          >
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="first_name" className="block text-xs font-medium text-gray-700 mb-1">
                  First Name*
                </label>
                <Input
                  id="first_name"
                  type="text"
                  {...register("first_name")}
                  placeholder="First name"
                  data-testid="test-first-name-input"
                  className={`w-full h-9 ${
                    errors.first_name ? "border-red-500 focus:border-red-500 focus:ring-red-500" : ""
                  }`}
                />
                {errors.first_name && (
                  <p className="mt-1 text-xs text-red-600">{errors.first_name.message}</p>
                )}
              </div>
              <div>
                <label htmlFor="last_name" className="block text-xs font-medium text-gray-700 mb-1">
                  Last Name*
                </label>
                <Input
                  id="last_name"
                  type="text"
                  {...register("last_name")}
                  placeholder="Last name"
                  data-testid="test-last-name-input"
                  className={`w-full h-9 ${
                    errors.last_name ? "border-red-500 focus:border-red-500 focus:ring-red-500" : ""
                  }`}
                />
                {errors.last_name && (
                  <p className="mt-1 text-xs text-red-600">{errors.last_name.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email address*
              </label>
              <Input
                id="email"
                type="email"
                {...register("email")}
                placeholder="Enter your email"
                data-testid="test-email-input"
                className={`w-full h-11 ${errors.email ? "border-red-500" : ""}`}
              />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password*
              </label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  {...register("password")}
                  placeholder="Create a strong password"
                  data-testid="test-password-input"
                  className={`w-full h-9 pr-10 ${errors.password ? "border-red-500" : ""}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  data-testid="test-password-toggle-button"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
              )}
              {password ? (
                <div className="mt-3">
                  <PasswordStrengthMeter password={password} />
                </div>
              ) : null}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                Confirm Password*
              </label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  {...register("confirmPassword")}
                  placeholder="Re-enter your password"
                  data-testid="test-confirm-password-input"
                  className={`w-full h-9 pr-10 ${errors.confirmPassword ? "border-red-500" : ""}`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  data-testid="test-confirm-password-toggle-button"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-red-600">{errors.confirmPassword.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="company_name" className="block text-sm font-medium text-gray-700 mb-2">
                Company Name <span className="text-gray-500 text-xs">(optional)</span>
              </label>
              <Input
                id="company_name"
                type="text"
                {...register("company_name")}
                placeholder="Enter your company name"
                className={`w-full h-11 ${errors.company_name ? "border-red-500" : ""}`}
              />
              {errors.company_name && (
                <p className="mt-1 text-xs text-red-600">{errors.company_name.message}</p>
              )}
            </div>

            {companyName && companyName.trim() ? (
              <div>
                <label htmlFor="slug" className="block text-xs font-medium text-gray-700 mb-1">
                  Company Slug <span className="text-gray-500 text-xs">(auto-generated)</span>
                </label>
                <Input
                  id="slug"
                  type="text"
                  {...register("slug")}
                  placeholder="company-slug"
                  data-testid="test-slug-input"
                  className={`w-full h-9 ${errors.slug ? "border-red-500" : ""}`}
                />
                {errors.slug && <p className="mt-1 text-xs text-red-600">{errors.slug.message}</p>}
                <p className="mt-1 text-xs text-gray-500">
                  Used in your account URL: /{currentSlug || "[slug]"}
                </p>
              </div>
            ) : null}

            {errors.root && (
              <div
                className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-md p-3"
                data-testid="test-error-message"
              >
                {errors.root.message}
              </div>
            )}

            <Button
              type="submit"
              disabled={isSubmitting || isSigningUp}
              data-testid="test-create-account-button"
              className="w-full h-9 bg-blue-600 hover:bg-blue-700 text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting || isSigningUp ? (
                <span className="flex items-center justify-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Processing...
                </span>
              ) : (
                "Continue"
              )}
            </Button>
          </form>

          <div className="text-center mt-3">
            <p className="text-xs text-gray-600">
              By creating an account, you agree to our{" "}
              <Link href="/terms" className="text-blue-600 hover:text-blue-700 hover:underline">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="text-blue-600 hover:text-blue-700 hover:underline">
                Privacy Policy
              </Link>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
