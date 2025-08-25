"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@synteraiq/design-system";
import { Input } from "@synteraiq/design-system";
import { Card, CardContent, CardHeader, CardTitle } from "@synteraiq/design-system";
import { Mail } from "lucide-react";
import { ThemeSwitcher } from "../../../src/ui/ClientLayoutShell/ThemeSwitcher";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setSuccess("");
    setError("");
    // Simulate API call
    setTimeout(() => {
      if (email.includes("@")) {
        setSuccess("If an account with that email exists, a reset link has been sent.");
      } else {
        setError("Please enter a valid email address.");
      }
      setIsLoading(false);
    }, 1200);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative">
      {/* Theme Switcher */}
      <ThemeSwitcher variant="floating" />

      <div className="w-full max-w-md px-4">
        <Card className="w-full">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-2xl font-bold">Reset your password</CardTitle>
            <p className="text-muted-foreground mt-2">Enter your email and we'll send you a reset link.</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <div className="relative mt-1">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="pl-10"
                    required
                  />
                </div>
              </div>
              {success && <div className="text-green-600 dark:text-green-400 text-sm">{success}</div>}
              {error && <div className="text-destructive text-sm">{error}</div>}
              <Button type="submit" className="w-full bg-[#a259ff] hover:bg-[#8b4dff]" disabled={isLoading}>
                {isLoading ? "Sending..." : "Send reset link"}
              </Button>
              <div className="text-center text-sm text-muted-foreground mt-4">
                <Link href="/auth/signin" className="text-[#a259ff] hover:underline font-medium transition-colors duration-200">
                  Back to sign in
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 