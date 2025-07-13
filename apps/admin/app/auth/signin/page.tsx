'use client';

import { useState } from "react";
import { Button } from "../../../../../packages/ui-kit/components/button";
import { Input } from "../../../../../packages/ui-kit/components/input";
import { Card, CardContent, CardHeader, CardTitle } from "../../../../../packages/ui-kit/components/card";
import { Separator } from "../../../../../packages/ui-kit/components/separator";
import { Mail, Lock, ArrowLeft } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [emailSubmitted, setEmailSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleEmailSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email) return;
    
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setEmailSubmitted(true);
      setIsLoading(false);
    }, 1000);
  };

  const handleBackToEmail = () => {
    setEmailSubmitted(false);
    setEmail("");
  };

  const handleOAuthLogin = (provider: string) => {
    // Handle OAuth login
    console.log(`Logging in with ${provider}`);
    // Redirect to OAuth provider
    window.location.href = `/api/auth/${provider}?email=${encodeURIComponent(email)}`;
  };

  const handleOTPLogin = () => {
    // Handle OTP login
    console.log('Requesting OTP for:', email);
    // Redirect to OTP page
    window.location.href = `/auth/otp?email=${encodeURIComponent(email)}`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md">
        <Card className="shadow-lg">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-2xl font-semibold">
              {emailSubmitted ? 'Choose your sign-in method' : 'Sign in to SynteraIQ'}
            </CardTitle>
            {emailSubmitted && (
              <p className="text-sm text-gray-600 mt-2">
                We'll send a magic link to <span className="font-medium">{email}</span>
              </p>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            {!emailSubmitted ? (
              // Email Input Step
              <form onSubmit={handleEmailSubmit} className="space-y-4">
                <div>
                  <Input
                    type="email"
                    placeholder="Enter your work email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full"
                  />
                </div>
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={isLoading || !email}
                >
                  {isLoading ? 'Checking...' : 'Continue'}
                </Button>
              </form>
            ) : (
              // Authentication Options Step
              <div className="space-y-4">
                <Button 
                  onClick={() => handleOAuthLogin('google')}
                  variant="outline" 
                  className="w-full justify-start"
                >
                  <Mail className="w-4 h-4 mr-3" />
                  Continue with Google
                </Button>
                
                <Button 
                  onClick={() => handleOAuthLogin('microsoft')}
                  variant="outline" 
                  className="w-full justify-start"
                >
                  <Mail className="w-4 h-4 mr-3" />
                  Continue with Microsoft
                </Button>
                
                <Separator />
                
                <Button 
                  onClick={handleOTPLogin}
                  variant="outline" 
                  className="w-full justify-start"
                >
                  <Lock className="w-4 h-4 mr-3" />
                  Continue with OTP
                </Button>
                
                <Button 
                  onClick={handleBackToEmail}
                  variant="ghost" 
                  className="w-full"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Use different email
                </Button>
              </div>
            )}
            
            <Separator />
            
            <p className="text-xs text-center text-gray-500">
              Powered by SynteraIQ – multi-tenant platform
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 