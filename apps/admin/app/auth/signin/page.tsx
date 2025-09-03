"use client";

import { useState } from "react";
import { Button } from "@synteraiq/design-system";
import { Input } from "@synteraiq/design-system";
import { Eye, EyeOff, Mail, Lock, Users, Building, Globe } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  authService,
  UserTier,
  type TierSetupData,
} from "@/src/services/auth-service";
import { useAuth } from "@/src/providers/AuthContext";
import { useAuthentication } from "../hooks/useAuthentication";

export default function SignInPage() {
  const { loginWithTestToken } = useAuthentication();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showTierSelection, setShowTierSelection] = useState(false);
  const [selectedTier, setSelectedTier] = useState<UserTier | null>(null);
  const [tierSetupData, setTierSetupData] = useState<TierSetupData | null>(
    null
  );
  const router = useRouter();
  const { refreshUser } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await authService.login({ email, password });

      // Check if user needs tier setup
      if (authService.needsTierSetup(response.user)) {
        setShowTierSelection(true);
      } else {
        // Follow the same pattern as quick test login - redirect to dashboard
        await refreshUser(response.user); // Ensure context is up-to-date
        console.log('Login successful, redirecting to dashboard...');
        router.push("/");
      }
    } catch (err: any) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleTierSelection = (tier: UserTier) => {
    setSelectedTier(tier);
    setTierSetupData({ tier });
  };

  const handleTierSetup = async () => {
    if (!tierSetupData) return;

    setIsLoading(true);
    setError("");

    try {
      const response = await authService.setupTier(tierSetupData);
      // Follow the same pattern as quick test login - redirect to dashboard
      await refreshUser(response.user); // Ensure context is up-to-date
      console.log('Tier setup successful, redirecting to dashboard...');
      router.push("/");
    } catch (err: any) {
      setError(err.message || "Tier setup failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleTestLogin = async () => {
    setIsLoading(true);
    setError("");

    try {
      console.log('Starting test login...');
      const response = await loginWithTestToken();
      console.log('Test login response:', response);

      // TODO: refactor the whole auth system, this is a workaround
      await refreshUser(response.user); // Ensure context is up-to-date
      localStorage.setItem('cached_user', JSON.stringify(response.user));
      localStorage.setItem('auth_token', response.access_token);
      console.log('User refreshed, redirecting to dashboard...');
      router.push("/");
    } catch (err: any) {
      console.error('Test login error:', err);
      setError(err.message || "Test login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToLogin = () => {
    setShowTierSelection(false);
    setSelectedTier(null);
    setTierSetupData(null);
    setError("");
  };

  if (showTierSelection) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="flex items-center justify-center mb-4">
                <div className="relative">
                  <span className="text-3xl font-bold text-gray-900">
                    synter
                  </span>
                  <span className="text-3xl font-bold text-blue-600">ai</span>
                  <span className="text-3xl font-bold text-gray-900">q</span>
                  <div className="absolute -top-1 left-[calc(50%-0.5rem)] w-2 h-2 bg-red-500 rounded-full"></div>
                  <div className="absolute -top-1 left-[calc(50%+0.5rem)] w-2 h-2 bg-blue-500 rounded-full"></div>
                </div>
              </div>
              <h1 className="text-2xl font-semibold text-gray-900 mb-2">
                Choose Your Plan
              </h1>
              <p className="text-gray-600">
                Select the plan that best fits your needs
              </p>
            </div>

            {/* Tier Selection */}
            <div className="space-y-4 mb-6">
              {/* Tier 0 - Individual */}
              <div
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${selectedTier === UserTier.TIER_0
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 hover:border-gray-300"
                  }`}
                onClick={() => handleTierSelection(UserTier.TIER_0)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-gray-100 rounded-lg">
                      <Users className="h-5 w-5 text-gray-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">Individual</h3>
                      <p className="text-sm text-gray-600">
                        Start using immediately
                      </p>
                    </div>
                  </div>
                  {selectedTier === UserTier.TIER_0 && (
                    <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    </div>
                  )}
                </div>
              </div>

              {/* Tier 1 - Small Teams */}
              <div
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${selectedTier === UserTier.TIER_1
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 hover:border-gray-300"
                  }`}
                onClick={() => handleTierSelection(UserTier.TIER_1)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Users className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">Small Teams</h3>
                      <p className="text-sm text-gray-600">
                        Invite your teammates
                      </p>
                    </div>
                  </div>
                  {selectedTier === UserTier.TIER_1 && (
                    <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    </div>
                  )}
                </div>
              </div>

              {/* Tier 2 - Enterprise */}
              <div
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${selectedTier === UserTier.TIER_2
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 hover:border-gray-300"
                  }`}
                onClick={() => handleTierSelection(UserTier.TIER_2)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <Building className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">Enterprise</h3>
                      <p className="text-sm text-gray-600">
                        Set up your organization
                      </p>
                    </div>
                  </div>
                  {selectedTier === UserTier.TIER_2 && (
                    <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Tier-specific setup form */}
            {selectedTier && (
              <div className="space-y-4 mb-6">
                {selectedTier === UserTier.TIER_1 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Account Name*
                    </label>
                    <Input
                      type="text"
                      placeholder="My Company"
                      className="w-full h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                      onChange={(e) =>
                        setTierSetupData((prev) => ({
                          ...prev!,
                          account_name: e.target.value,
                        }))
                      }
                    />
                  </div>
                )}

                {selectedTier === UserTier.TIER_2 && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Account Name*
                      </label>
                      <Input
                        type="text"
                        placeholder="My Company"
                        className="w-full h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                        onChange={(e) =>
                          setTierSetupData((prev) => ({
                            ...prev!,
                            account_name: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Organization Name*
                      </label>
                      <Input
                        type="text"
                        placeholder="My Organization"
                        className="w-full h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                        onChange={(e) =>
                          setTierSetupData((prev) => ({
                            ...prev!,
                            organization_name: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div data-testid="test-error-message" className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-md p-3 mb-4">
                {error}
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button
                onClick={handleTierSetup}
                disabled={isLoading || !selectedTier}
                className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-medium"
              >
                {isLoading ? "Setting up..." : "Continue"}
              </Button>

              <Button
                onClick={handleBackToLogin}
                variant="outline"
                className="w-full h-11 border-gray-300 bg-white hover:bg-gray-50 text-gray-700 font-medium"
              >
                Back to Login
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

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

              {/* Test Login Button */}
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
                href="/auth/register"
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
