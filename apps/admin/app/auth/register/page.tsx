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
} from "../../../lib/auth-service";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showTierSelection, setShowTierSelection] = useState(false);
  const [selectedTier, setSelectedTier] = useState<UserTier | null>(null);
  const [tierSetupData, setTierSetupData] = useState<TierSetupData | null>(
    null
  );
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    // Validate passwords match
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    // Validate password strength
    if (password.length < 8) {
      setError("Password must be at least 8 characters long");
      setIsLoading(false);
      return;
    }

    try {
      // Simulate registration API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // After successful registration, show tier selection
      setShowTierSelection(true);
    } catch (err: any) {
      setError(err.message || "Registration failed. Please try again.");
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
      // For new registrations, we might not have a token yet
      // In this case, we'll simulate the tier setup and redirect
      if (!authService.getToken()) {
        // Simulate successful tier setup for demo purposes
        await new Promise((resolve) => setTimeout(resolve, 1000));

        // Create a mock user response
        const mockUser = {
          user_id: `user_${Date.now()}`,
          email,
          first_name: "User",
          last_name: "Name",
          tier: tierSetupData.tier,
          roles: ["user"],
          ...(tierSetupData.tier === "tier_1" && {
            account_name: tierSetupData.account_name,
            organization_name: tierSetupData.organization_name,
          }),
          ...(tierSetupData.tier === "tier_2" && {
            account_name: tierSetupData.account_name,
            organization_name: tierSetupData.organization_name,
          }),
        };

        const redirectPath = authService.getTierRedirectPath(mockUser);
        router.push(redirectPath);
        return;
      }

      // Call the actual tier setup API if we have a token
      const response = await authService.setupTier(tierSetupData);

      // Redirect to appropriate tier-specific page
      const redirectPath = authService.getTierRedirectPath({
        user_id: response.user.user_id,
        email: response.user.email,
        first_name: response.user.first_name,
        last_name: response.user.last_name,
        tier: response.user.tier,
        roles: response.user.roles,
      });
      router.push(redirectPath);
    } catch (err: any) {
      console.error("Tier setup error:", err);
      setError(err.message || "Tier setup failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToRegister = () => {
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
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                  selectedTier === UserTier.TIER_0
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
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                  selectedTier === UserTier.TIER_1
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
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                  selectedTier === UserTier.TIER_2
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
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Account Name*
                    </label>
                    <Input
                      type="text"
                      placeholder="My Team Account"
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
                      <label className="block text-sm font-medium text-gray-700 mb-2">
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
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Organization Name*
                      </label>
                      <Input
                        type="text"
                        placeholder="My Department"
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
              <div className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-md p-3 mb-4">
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
                onClick={handleBackToRegister}
                variant="outline"
                className="w-full h-11 border-gray-300 bg-white hover:bg-gray-50 text-gray-700 font-medium"
              >
                Back to Register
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
              Create Account
            </h1>
            <p className="text-gray-600">Join Beezops to get started</p>
          </div>

          {/* Registration Form */}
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
                placeholder="Email address*"
                className="w-full h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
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
                  placeholder="Password*"
                  className="w-full h-11 pr-10 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  required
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
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm Password*"
                  className="w-full h-11 pr-10 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPassword ? (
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
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-medium"
            >
              {isLoading ? "Creating account..." : "Create Account"}
            </Button>
          </form>

          {/* Divider */}
          <div className="flex items-center my-6">
            <div className="flex-1 h-px bg-gray-300" />
            <span className="mx-4 text-sm text-gray-500">OR</span>
            <div className="flex-1 h-px bg-gray-300" />
          </div>

          {/* Google Sign Up Button */}
          <Button
            variant="outline"
            className="w-full h-11 border-gray-300 bg-white hover:bg-gray-50 text-gray-700 font-medium"
            type="button"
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

          {/* Terms and Privacy */}
          <div className="text-center mt-6">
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
          <div className="text-center mt-6">
            <span className="text-sm text-gray-600">
              Already have an account?{" "}
            </span>
            <Link
              href="/auth/signin"
              className="text-sm text-blue-600 hover:text-blue-700 hover:underline font-medium"
            >
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
