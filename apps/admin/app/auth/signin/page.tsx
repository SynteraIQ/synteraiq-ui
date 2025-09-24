"use client";

import { useAuth } from "@/src/providers/AuthContext";
import { Button, Input } from "@synteraiq/design-system";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";

function SignInContent() {
  // Determine if we're in development environment
  const isDev = process.env.NODE_ENV === 'development' || process.env.NEXT_PUBLIC_ENV === 'development';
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
