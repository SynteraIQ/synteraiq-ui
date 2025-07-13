"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "../../../../packages/ui-kit/components/button";
import { Input } from "../../../../packages/ui-kit/components/input";
import { Label } from "../../../../packages/ui-kit/components/label";
import { Card, CardContent, CardHeader, CardTitle } from "../../../../packages/ui-kit/components/card";
import { ArrowLeft, Mail, Lock, CheckCircle } from "lucide-react";

export default function RegisterPage() {
  const [step, setStep] = useState<"email" | "otp" | "success">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // Simulate API call to send OTP
      await new Promise(resolve => setTimeout(resolve, 1000));
      setStep("otp");
    } catch (err) {
      setError("Failed to send OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // Simulate API call to verify OTP
      await new Promise(resolve => setTimeout(resolve, 1000));
      setStep("success");
    } catch (err) {
      setError("Invalid OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const resendOtp = async () => {
    setIsLoading(true);
    setError("");

    try {
      // Simulate API call to resend OTP
      await new Promise(resolve => setTimeout(resolve, 1000));
      setError("OTP resent successfully!");
    } catch (err) {
      setError("Failed to resend OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="w-full">
        <div className="h-1 w-full bg-[#a259ff]" />
        <header className="flex justify-between items-center px-8 py-3 border-b bg-white">
          <div className="flex items-center gap-2">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="28" height="28" rx="6" fill="#111" />
              <circle cx="14" cy="14" r="7" fill="#a259ff" />
            </svg>
            <span className="ml-2 text-xl font-bold tracking-tight text-black">SynteraIQ</span>
          </div>
          <Link href="/" className="text-sm text-gray-600 hover:text-gray-900">
            Back to home
          </Link>
        </header>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {step === "email" && (
            <Card className="w-full">
              <CardHeader className="text-center pb-4">
                <CardTitle className="text-2xl font-bold">Create your account</CardTitle>
                <p className="text-gray-600 mt-2">
                  Get started with SynteraIQ in seconds. No password required.
                </p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleEmailSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="email" className="text-sm font-medium">
                      Email address
                    </Label>
                    <div className="relative mt-1">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email"
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="text-red-600 text-sm">{error}</div>
                  )}

                  <Button 
                    type="submit" 
                    className="w-full bg-[#a259ff] hover:bg-[#8b4dff]"
                    disabled={isLoading}
                  >
                    {isLoading ? "Sending..." : "Continue with email"}
                  </Button>

                  <div className="text-center text-sm text-gray-600">
                    By continuing, you agree to our{" "}
                    <Link href="/terms" className="text-[#a259ff] hover:underline">
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link href="/privacy" className="text-[#a259ff] hover:underline">
                      Privacy Policy
                    </Link>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {step === "otp" && (
            <Card className="w-full">
              <CardHeader className="text-center pb-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setStep("email")}
                  className="absolute left-4 top-4"
                >
                  <ArrowLeft className="w-4 h-4" />
                </Button>
                <CardTitle className="text-2xl font-bold">Check your email</CardTitle>
                <p className="text-gray-600 mt-2">
                  We sent a verification code to <strong>{email}</strong>
                </p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleOtpSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="otp" className="text-sm font-medium">
                      Verification code
                    </Label>
                    <div className="relative mt-1">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <Input
                        id="otp"
                        type="text"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        placeholder="Enter 6-digit code"
                        className="pl-10"
                        maxLength={6}
                        required
                      />
                    </div>
                  </div>

                  {error && (
                    <div className={`text-sm ${error.includes("resent") ? "text-green-600" : "text-red-600"}`}>
                      {error}
                    </div>
                  )}

                  <Button 
                    type="submit" 
                    className="w-full bg-[#a259ff] hover:bg-[#8b4dff]"
                    disabled={isLoading}
                  >
                    {isLoading ? "Verifying..." : "Verify email"}
                  </Button>

                  <div className="text-center">
                    <button
                      type="button"
                      onClick={resendOtp}
                      disabled={isLoading}
                      className="text-sm text-[#a259ff] hover:underline disabled:opacity-50"
                    >
                      Didn't receive the code? Resend
                    </button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {step === "success" && (
            <Card className="w-full">
              <CardHeader className="text-center pb-4">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <CardTitle className="text-2xl font-bold">Welcome to SynteraIQ!</CardTitle>
                <p className="text-gray-600 mt-2">
                  Your account has been created successfully.
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Button 
                    onClick={() => window.location.href = "http://localhost:3000/dashboard"}
                    className="w-full bg-[#a259ff] hover:bg-[#8b4dff]"
                  >
                    Go to Dashboard
                  </Button>
                  
                  <div className="text-center text-sm text-gray-600">
                    Need help?{" "}
                    <Link href="/support" className="text-[#a259ff] hover:underline">
                      Contact support
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
} 