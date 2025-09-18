"use client";

import { useAuth } from "@/src/providers/AuthContext";
import { Button, Input } from "@synteraiq/design-system";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";

function SignInContent() {
  const { quickLogin, login } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");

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


  // Determine if we're in production
  const isProduction = process.env.NODE_ENV === 'production';

  const handleTestLogin = async () => {
    setIsLoading(true);
    const success = await quickLogin();
    console.log("Quick login success:", success);
    if (!success) {
      setError("Quick login failed. Please try again.");
    }
    setIsLoading(false);
  };



  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Main Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          {/* Header/Branding */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <div className="relative">
                <span className="text-3xl font-bold text-gray-900">synter</span>
                <span className="text-3xl font-bold text-blue-600">ai</span>
                <span className="text-3xl font-bold text-gray-900">q</span>
                {/* Small circles above the 'i's */}
                <div className="absolute -top-1 left-[calc(50%-0.5rem)] w-2 h-2 bg-red-500 rounded-full"></div>
                <div className="absolute -top-1 left-[calc(50%+0.5rem)] w-2 h-2 bg-blue-500 rounded-full"></div>
              </div>
            </div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">
              Welcome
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

              {/* Test Login Button - Only show in non-production environments */}
              {!isProduction && (
                <Button
                  type="button"
                  onClick={handleTestLogin}
                  disabled={isLoading}
                  data-testid="test-quick-login-button"
                  loading={isLoading}
                  variant="outline"
                  className="w-full h-11 border-gray-300 bg-white hover:bg-gray-50 text-gray-700 font-medium"
                  title="Quick access for testing purposes - skips email/password validation"
                >
                  Quick Test Login
                </Button>
              )}
            </div>
          </form>

          {/* Divider */}
          <div className="flex items-center my-6">
            <div className="flex-1 h-px bg-gray-300" />
            <span className="mx-4 text-sm text-gray-500">OR</span>
            <div className="flex-1 h-px bg-gray-300" />
          </div>

          {/* Google Login Button */}
          <Button
            variant="outline"
            data-testid="test-google-login-button"
            className="w-full h-11 border-gray-300 bg-white hover:bg-gray-50 text-gray-700 font-medium"
            type="button"
            title="Sign in using your Google account"
          >
            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M21.805 12.23c0-.638-.057-1.252-.163-1.84H12v3.48h5.54a4.73 4.73 0 0 1-2.05 3.11v2.58h3.31c1.94-1.79 3.05-4.43 3.05-7.33Z"
              />
              <path
                fill="#34A853"
                d="M12 22c2.7 0 4.97-.89 6.63-2.41l-3.31-2.58c-.92.62-2.09.99-3.32.99-2.55 0-4.71-1.72-5.48-4.03H3.1v2.53A9.99 9.99 0 0 0 12 22Z"
              />
              <path
                fill="#FBBC05"
                d="M6.52 13.97A5.99 5.99 0 0 1 6.13 12c0-.68.12-1.34.33-1.97V7.5H3.1A9.99 9.99 0 0 0 2 12c0 1.64.39 3.19 1.1 4.5l3.42-2.53Z"
              />
              <path
                fill="#EA4335"
                d="M12 6.5c1.47 0 2.78.51 3.81 1.5l2.85-2.85C16.97 3.89 14.7 3 12 3A9.99 9.99 0 0 0 3.1 7.5l3.42 2.53C7.29 8.22 9.45 6.5 12 6.5Z"
              />
            </svg>
            Continue with Google
          </Button>

          {/* Footer Links */}
          <div className="text-center mt-6 space-y-2">
            <div>
              <Link
                href="/auth/reset"
                data-testid="test-forgot-password-link"
                className="text-sm text-blue-600 hover:text-blue-700 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div>
              <span className="text-sm text-gray-600">
                Don't have an account?{" "}
              </span>
              <Link
                href="/auth/signup"
                data-testid="test-signup-link"
                className="text-sm text-blue-600 hover:text-blue-700 hover:underline font-medium"
              >
                Sign up
              </Link>
            </div>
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
