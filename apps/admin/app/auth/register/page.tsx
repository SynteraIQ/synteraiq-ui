"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@ui/button";
import { Input } from "@ui/input";
import { Label } from "@ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ui/select";
import { ArrowLeft, Mail, Lock, CheckCircle, Building, Users, Upload } from "lucide-react";
import { ThemeSwitcher } from "../../components/ThemeSwitcher";

type Step = "email-password" | "otp" | "account" | "organization" | "setup" | "success";

export default function RegisterPage() {
  const [step, setStep] = useState<Step>("email-password");
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    otp: "",
    accountName: "",
    accountType: "create", // "create" or "join"
    organizationName: "",
    organizationType: "airports", // "airports", "manufacturing", "retail", etc.
    inviteEmails: "",
    departments: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleEmailPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    // Validate password strength
    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters long");
      setIsLoading(false);
      return;
    }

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
      setStep("account");
    } catch (err) {
      setError("Invalid OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    if (!formData.accountName.trim()) {
      setError("Account name is required");
      setIsLoading(false);
      return;
    }

    try {
      // Simulate API call to create account
      await new Promise(resolve => setTimeout(resolve, 1000));
      setStep("organization");
    } catch (err) {
      setError("Failed to create account. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOrganizationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    if (!formData.organizationName.trim()) {
      setError("Organization name is required");
      setIsLoading(false);
      return;
    }

    try {
      // Simulate API call to create organization
      await new Promise(resolve => setTimeout(resolve, 1000));
      setStep("setup");
    } catch (err) {
      setError("Failed to create organization. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // Simulate API call to complete setup
      await new Promise(resolve => setTimeout(resolve, 1000));
      setStep("success");
    } catch (err) {
      setError("Failed to complete setup. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const resendOtp = async () => {
    setIsLoading(true);
    setError("");

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setError("OTP resent successfully!");
    } catch (err) {
      setError("Failed to resend OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const updateFormData = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Theme Switcher */}
      <ThemeSwitcher variant="floating" />

      {/* Header */}
      <div className="w-full">
        <div className="h-1 w-full bg-[#a259ff]" />
        <header className="flex justify-between items-center px-8 py-3 border-b border-border bg-background">
          <div className="flex items-center gap-2">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="28" height="28" rx="6" fill="#111" />
              <circle cx="14" cy="14" r="7" fill="#a259ff" />
            </svg>
            <span className="ml-2 text-xl font-bold tracking-tight text-foreground">SynteraIQ</span>
          </div>
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
            Back to home
          </Link>
        </header>
      </div>

      {/* Progress Bar */}
      <div className="bg-background border-b border-border px-8 py-4">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-between">
            {["email-password", "otp", "account", "organization", "setup", "success"].map((stepName, index) => (
              <div key={stepName} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step === stepName 
                    ? "bg-[#a259ff] text-white" 
                    : index < ["email-password", "otp", "account", "organization", "setup", "success"].indexOf(step)
                    ? "bg-green-500 text-white"
                    : "bg-muted text-muted-foreground"
                }`}>
                  {index + 1}
                </div>
                {index < 5 && (
                  <div className={`w-12 h-1 mx-2 ${
                    index < ["email-password", "otp", "account", "organization", "setup", "success"].indexOf(step)
                    ? "bg-green-500"
                    : "bg-muted"
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {/* Step 1: Email & Password */}
          {step === "email-password" && (
            <Card className="w-full">
              <CardHeader className="text-center pb-4">
                <CardTitle className="text-2xl font-bold">Create your account</CardTitle>
                <p className="text-muted-foreground mt-2">
                  Get started with SynteraIQ. We'll send you a verification code.
                </p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleEmailPasswordSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="email" className="text-sm font-medium">
                      Email address
                    </Label>
                    <div className="relative mt-1">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateFormData("email", e.target.value)}
                        placeholder="Enter your email"
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="password" className="text-sm font-medium">
                      Password
                    </Label>
                    <div className="relative mt-1">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                      <Input
                        id="password"
                        type="password"
                        value={formData.password}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateFormData("password", e.target.value)}
                        placeholder="Create a password"
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="confirmPassword" className="text-sm font-medium">
                      Confirm Password
                    </Label>
                    <div className="relative mt-1">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                      <Input
                        id="confirmPassword"
                        type="password"
                        value={formData.confirmPassword}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateFormData("confirmPassword", e.target.value)}
                        placeholder="Confirm your password"
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="text-destructive text-sm">{error}</div>
                  )}

                  <Button 
                    type="submit" 
                    className="w-full bg-[#a259ff] hover:bg-[#8b4dff]"
                    disabled={isLoading}
                  >
                    {isLoading ? "Sending..." : "Continue with email"}
                  </Button>

                  <div className="text-center text-sm text-muted-foreground">
                    By continuing, you agree to our{" "}
                    <Link href="/terms" className="text-[#a259ff] hover:underline">
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link href="/privacy" className="text-[#a259ff] hover:underline">
                      Privacy Policy
                    </Link>
                  </div>

                  <div className="text-center text-sm text-muted-foreground mt-4">
                    Already have an account?{" "}
                    <Link 
                      href={`${process.env.NEXT_PUBLIC_ADMIN_URL || 'http://localhost:3000'}/auth/signin`}
                      className="text-[#a259ff] hover:underline font-medium transition-colors duration-200"
                    >
                      Sign in
                    </Link>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Step 2: OTP Verification */}
          {step === "otp" && (
            <Card className="w-full">
              <CardHeader className="text-center pb-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setStep("email-password")}
                  className="absolute left-4 top-4"
                >
                  <ArrowLeft className="w-4 h-4" />
                </Button>
                <CardTitle className="text-2xl font-bold">Check your email</CardTitle>
                <p className="text-muted-foreground mt-2">
                  We sent a verification code to <strong>{formData.email}</strong>
                </p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleOtpSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="otp" className="text-sm font-medium">
                      Verification code
                    </Label>
                    <div className="relative mt-1">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                      <Input
                        id="otp"
                        type="text"
                        value={formData.otp}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateFormData("otp", e.target.value)}
                        placeholder="Enter 6-digit code"
                        className="pl-10"
                        maxLength={6}
                        required
                      />
                    </div>
                  </div>

                  {error && (
                    <div className={`text-sm ${error.includes("resent") ? "text-green-600" : "text-destructive"}`}>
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

          {/* Step 3: Account Setup */}
          {step === "account" && (
            <Card className="w-full">
              <CardHeader className="text-center pb-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setStep("otp")}
                  className="absolute left-4 top-4"
                >
                  <ArrowLeft className="w-4 h-4" />
                </Button>
                <CardTitle className="text-2xl font-bold">Create or Join Account</CardTitle>
                <p className="text-muted-foreground mt-2">
                  Set up your account structure
                </p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAccountSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="accountType" className="text-sm font-medium">
                      Account Type
                    </Label>
                    <Select value={formData.accountType} onValueChange={(value: string) => updateFormData("accountType", value)}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="create">Create new account</SelectItem>
                        <SelectItem value="join">Join existing account</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="accountName" className="text-sm font-medium">
                      Account Name
                    </Label>
                    <div className="relative mt-1">
                      <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                      <Input
                        id="accountName"
                        type="text"
                        value={formData.accountName}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateFormData("accountName", e.target.value)}
                        placeholder="e.g., GMR"
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="text-destructive text-sm">{error}</div>
                  )}

                  <Button 
                    type="submit" 
                    className="w-full bg-[#a259ff] hover:bg-[#8b4dff]"
                    disabled={isLoading}
                  >
                    {isLoading ? "Creating..." : "Continue"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Step 4: Organization Setup */}
          {step === "organization" && (
            <Card className="w-full">
              <CardHeader className="text-center pb-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setStep("account")}
                  className="absolute left-4 top-4"
                >
                  <ArrowLeft className="w-4 h-4" />
                </Button>
                <CardTitle className="text-2xl font-bold">Create First Organization</CardTitle>
                <p className="text-muted-foreground mt-2">
                  Set up your primary organization
                </p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleOrganizationSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="organizationName" className="text-sm font-medium">
                      Organization Name
                    </Label>
                    <div className="relative mt-1">
                      <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                      <Input
                        id="organizationName"
                        type="text"
                        value={formData.organizationName}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateFormData("organizationName", e.target.value)}
                        placeholder="e.g., GMR Airports"
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="organizationType" className="text-sm font-medium">
                      Industry Type
                    </Label>
                    <Select value={formData.organizationType} onValueChange={(value: string) => updateFormData("organizationType", value)}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="airports">Airports & Aviation</SelectItem>
                        <SelectItem value="manufacturing">Manufacturing</SelectItem>
                        <SelectItem value="retail">Retail</SelectItem>
                        <SelectItem value="healthcare">Healthcare</SelectItem>
                        <SelectItem value="finance">Finance</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {error && (
                    <div className="text-destructive text-sm">{error}</div>
                  )}

                  <Button 
                    type="submit" 
                    className="w-full bg-[#a259ff] hover:bg-[#8b4dff]"
                    disabled={isLoading}
                  >
                    {isLoading ? "Creating..." : "Continue"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Step 5: Setup & Invitations */}
          {step === "setup" && (
            <Card className="w-full">
              <CardHeader className="text-center pb-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setStep("organization")}
                  className="absolute left-4 top-4"
                >
                  <ArrowLeft className="w-4 h-4" />
                </Button>
                <CardTitle className="text-2xl font-bold">Complete Setup</CardTitle>
                <p className="text-muted-foreground mt-2">
                  Invite team members and configure departments
                </p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSetupSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="inviteEmails" className="text-sm font-medium">
                      Invite Team Members (Optional)
                    </Label>
                    <div className="relative mt-1">
                      <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                      <Input
                        id="inviteEmails"
                        type="text"
                        value={formData.inviteEmails}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateFormData("inviteEmails", e.target.value)}
                        placeholder="email1@company.com, email2@company.com"
                        className="pl-10"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Separate multiple emails with commas
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="departments" className="text-sm font-medium">
                      Departments (Optional)
                    </Label>
                    <div className="relative mt-1">
                      <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                      <Input
                        id="departments"
                        type="text"
                        value={formData.departments}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateFormData("departments", e.target.value)}
                        placeholder="Finance, Operations, IT, HR"
                        className="pl-10"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Separate departments with commas
                    </p>
                  </div>

                  {error && (
                    <div className="text-destructive text-sm">{error}</div>
                  )}

                  <Button 
                    type="submit" 
                    className="w-full bg-[#a259ff] hover:bg-[#8b4dff]"
                    disabled={isLoading}
                  >
                    {isLoading ? "Setting up..." : "Complete Setup"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Step 6: Success */}
          {step === "success" && (
            <Card className="w-full">
              <CardHeader className="text-center pb-4">
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
                </div>
                <CardTitle className="text-2xl font-bold">Welcome to SynteraIQ!</CardTitle>
                <p className="text-muted-foreground mt-2">
                  Your account and organization have been created successfully.
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="bg-muted p-4 rounded-lg">
                    <h4 className="font-medium mb-2">Next Steps:</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Upload your AOP (Annual Operating Plan)</li>
                      <li>• Configure approval workflows</li>
                      <li>• Set up CapEx categories</li>
                      <li>• Invite additional team members</li>
                    </ul>
                  </div>
                  
                  <Button 
                    onClick={() => window.location.href = `${process.env.NEXT_PUBLIC_ADMIN_URL || 'http://localhost:3000'}/dashboard`}
                    className="w-full bg-[#a259ff] hover:bg-[#8b4dff]"
                  >
                    Go to Dashboard
                  </Button>
                  
                  <div className="text-center text-sm text-muted-foreground">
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