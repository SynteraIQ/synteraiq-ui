"use client";

import { Button, Input } from "@synteraiq/design-system";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { otpApiService } from "@/src/features/platform/auth/services/otp-api-service";
import Image from "next/image";
import imgSrc from "@/public/GMRLogo.png";
import {
  isAuthDevEnvironment,
  PRODUCTION_AUTH_PRODUCT_TITLE,
} from "@/src/features/platform/auth/utils/auth-ui-environment";

interface AzureUserDetails {
  email: string;
  first_name: string;
  last_name: string;
  azure_id: string;
  tenant_id: string;
  display_name: string;
  azure_token: string;
}

export default function VerifyOTPPage() {
  const isDev = isAuthDevEnvironment();

  const [otp, setOtp] = useState<string[]>(new Array(6).fill(""));
  const [azureUserDetails, setAzureUserDetails] = useState<AzureUserDetails | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [canResend, setCanResend] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isResending, setIsResending] = useState(false);
  const [maxAttemptsExceeded, setMaxAttemptsExceeded] = useState(false);
  const router = useRouter();
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Load Azure user details and check if we should be here
  useEffect(() => {
    const azureUserData = sessionStorage.getItem('azure_user_details');
    if (!azureUserData) {
      console.log('[Verify OTP] No Azure user details found, redirecting to signin');
      router.replace('/auth/signin');
      return;
    }

    try {
      const userDetails: AzureUserDetails = JSON.parse(azureUserData);
      setAzureUserDetails(userDetails);
      console.log('[Verify OTP] Azure user details loaded:', userDetails);
      
      // Check if OTP was already sent recently
      const otpSentTime = sessionStorage.getItem('otp_sent_time');
      if (otpSentTime) {
        const sentTime = parseInt(otpSentTime);
        const now = Date.now();
        const elapsed = Math.floor((now - sentTime) / 1000);
        const remaining = Math.max(0, 60 - elapsed); // 60 second cooldown
        
        if (remaining > 0) {
          setTimeLeft(remaining);
          setCanResend(false);
        } else {
          setCanResend(true);
        }
      } else {
        setCanResend(true);
      }
    } catch (error) {
      console.error('[Verify OTP] Failed to parse Azure user details:', error);
      router.replace('/auth/signin');
    }
  }, [router]);

  // Timer countdown
  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !canResend) {
      setCanResend(true);
    }
  }, [timeLeft, canResend]);

  const handleOtpChange = (index: number, value: string) => {
    if (isNaN(Number(value))) return;

    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all fields are filled
    if (newOtp.every(digit => digit !== "") && newOtp.join("").length === 6) {
      handleVerifyOTP(newOtp.join(""));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0 && inputRefs.current[index - 1]) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '');
    
    if (pastedData.length === 6) {
      const newOtp = pastedData.split('');
      setOtp(newOtp);
      
      // Focus the last input
      if (inputRefs.current[5]) {
        inputRefs.current[5]?.focus();
      }
      
      // Auto-submit pasted OTP
      handleVerifyOTP(pastedData);
    }
  };

  const handleSendOTP = async () => {
    if (!azureUserDetails || !canResend) return;

    setIsResending(true);
    try {
      await otpApiService.sendOTP({
        email: azureUserDetails.email,
        user_name: `${azureUserDetails.first_name} ${azureUserDetails.last_name}`,
        otp_type: 'azure_sso_signup',
        context: {
          azure_verified: true,
          tenant_id: azureUserDetails.tenant_id,
        },
      });

      // Store the time when OTP was sent
      sessionStorage.setItem('otp_sent_time', Date.now().toString());
      
      setTimeLeft(60); // 60 second cooldown
      setCanResend(false);
      setMaxAttemptsExceeded(false); // Reset max attempts exceeded flag
      setOtp(new Array(6).fill("")); // Clear OTP inputs for fresh start
      
      toast.success("Verification code sent to your email!");
      
      // Focus first input for new code entry
      if (inputRefs.current[0]) {
        inputRefs.current[0]?.focus();
      }
    } catch (error: any) {
      console.error('[Verify OTP] Failed to send OTP:', error);
      
      // The error message is now properly extracted from the nested structure
      const errorMessage = error.message || "Failed to send verification code";
      toast.error(errorMessage);
    } finally {
      setIsResending(false);
    }
  };

  const handleVerifyOTP = async (otpCode?: string) => {
    if (!azureUserDetails) return;

    const codeToVerify = otpCode || otp.join("");
    if (codeToVerify.length !== 6) {
      toast.error("Please enter a 6-digit verification code");
      return;
    }

    setIsLoading(true);
    try {
      await otpApiService.verifyOTP({
        email: azureUserDetails.email,
        otp_code: codeToVerify,
        otp_type: 'azure_sso_signup',
      });
      // Store verification status
      sessionStorage.setItem('otp_verified', 'true');
      sessionStorage.setItem('verified_otp_code', codeToVerify);
      
      toast.success("Email verified successfully!");
      if (isDev) {
        router.push("/auth/signup");
      } else {
        sessionStorage.removeItem("azure_user_details");
        sessionStorage.removeItem("otp_sent_time");
        router.replace(
          `/auth/signin?message=${encodeURIComponent(
            "Self-service registration is not available. Please contact your administrator."
          )}`
        );
      }
    } catch (error: any) {
      console.error('[Verify OTP] Failed to verify OTP:', error);
      console.error('[Verify OTP] Error code:', error.code);
      console.error('[Verify OTP] Error detail:', error.detail);
      
      const errorMessage = error.message || "Invalid verification code";
      const errorCode = error.code;
      
      // Check if maximum attempts exceeded
      if (errorCode === 'MAX_ATTEMPTS_EXCEEDED') {
        console.log('[Verify OTP] Max attempts exceeded - showing warning');
        toast.error(errorMessage, {
          description: "Please request a new verification code to try again.",
          duration: 6000,
        });
        
        // Show warning but maintain the timer - don't enable resend immediately
        setMaxAttemptsExceeded(true);
        
        // Check if resend is available based on timer
        const otpSentTime = sessionStorage.getItem('otp_sent_time');
        if (otpSentTime) {
          const sentTime = parseInt(otpSentTime);
          const now = Date.now();
          const elapsed = Math.floor((now - sentTime) / 1000);
          const remaining = Math.max(0, 60 - elapsed);
          
          if (remaining > 0) {
            setTimeLeft(remaining);
            setCanResend(false);
          } else {
            setCanResend(true);
            setTimeLeft(0);
          }
        } else {
          // If no OTP was sent yet, enable resend
          setCanResend(true);
          setTimeLeft(0);
        }
      } else {
        toast.error(errorMessage);
      }
      
      // Clear the OTP inputs on error
      setOtp(new Array(6).fill(""));
      if (inputRefs.current[0]) {
        inputRefs.current[0]?.focus();
      }
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!azureUserDetails) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-6">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="flex flex-col items-center justify-center mb-3 space-y-2">
              {isDev ? (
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
                <>
                  <Image
                    src={imgSrc}
                    alt="GMR Logo"
                    className="h-10 w-auto"
                  />
                  <div>
                    <h2 className="text-base font-semibold text-primary">{PRODUCTION_AUTH_PRODUCT_TITLE}</h2>
                    <p className="text-[10px] text-muted-foreground">Secure • Intelligent • Enterprise-ready</p>
                  </div>
                </>
              )}
            </div>
            
            <h1 className="text-xl font-semibold text-gray-900 mb-2">
              Verify Your Email
            </h1>
            <p className="text-sm text-gray-600">
              We've sent a 6-digit verification code to
            </p>
            <p className="text-sm font-medium text-gray-900">
              {azureUserDetails.email}
            </p>
          </div>

          {/* OTP Input */}
          <div className="mb-6">
            <label className={`block text-sm font-medium mb-3 text-center ${
              maxAttemptsExceeded ? 'text-amber-700' : 'text-gray-700'
            }`}>
              {maxAttemptsExceeded ? 'Code Expired' : 'Enter Verification Code'}
            </label>
            <div className="flex justify-center space-x-2" onPaste={handlePaste}>
              {otp.map((digit, index) => (
                <Input
                  key={index}
                  ref={(el) => { inputRefs.current[index] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className={`w-12 h-12 text-center text-lg font-semibold border-2 ${
                    isLoading ? 'animate-pulse bg-gray-50' : ''
                  } ${
                    maxAttemptsExceeded 
                      ? "border-amber-300 bg-amber-50 cursor-not-allowed" 
                      : digit 
                        ? "border-blue-500 bg-blue-50" 
                        : "border-gray-300 focus:border-blue-500"
                  }`}
                  disabled={isLoading || maxAttemptsExceeded}
                />
              ))}
            </div>
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="text-blue-600 text-sm bg-blue-50 border border-blue-200 rounded-md p-3 text-center mb-4">
              <div className="flex items-center justify-center space-x-2">
                <svg className="animate-spin h-4 w-4 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Verifying your code...</span>
              </div>
            </div>
          )}

          {/* Max Attempts Warning */}
          {maxAttemptsExceeded && (
            <div className="text-amber-700 text-sm bg-amber-50 border border-amber-300 rounded-md p-3 mb-4">
              <div className="flex items-start space-x-2">
                <svg className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                </svg>
                <div className="flex-1">
                  <p className="font-semibold mb-1">Maximum attempts exceeded</p>
                  <p className="text-xs">
                    This verification code has expired. 
                    {!canResend && timeLeft > 0 
                      ? ` Wait ${formatTime(timeLeft)} to request a new code.`
                      : ' Please request a new code below.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Verify Button */}
          {/* <Button
            onClick={() => handleVerifyOTP()}
            disabled={otp.some(digit => digit === "") || isLoading}
            className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed mb-4"
          >
            {isLoading ? "Verifying..." : "Verify Email"}
          </Button> */}

          {/* Resend Section */}
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-2">
              {maxAttemptsExceeded ? "Request a new verification code:" : "Didn't receive the code?"}
            </p>
            
            {canResend ? (
              <Button
                onClick={handleSendOTP}
                disabled={isResending || isLoading}
                variant="outline"
                className={maxAttemptsExceeded 
                  ? "text-amber-700 border-amber-300 hover:text-amber-800 hover:bg-amber-50" 
                  : "text-blue-600 hover:text-blue-700 hover:bg-blue-50"}
              >
                {isResending ? "Sending..." : "Send New Code"}
              </Button>
            ) : (
              <p className={`text-sm ${maxAttemptsExceeded ? 'text-amber-700 font-medium' : 'text-gray-500'}`}>
                {maxAttemptsExceeded 
                  ? `Please wait ${formatTime(timeLeft)} to request a new code`
                  : `Resend available in ${formatTime(timeLeft)}`}
              </p>
            )}
          </div>

          {/* Back Link */}
          <div className="text-center mt-4 pt-4 border-t border-gray-200">
            <button
              onClick={() => router.push('/auth/signin')}
              className="text-sm text-gray-600 hover:text-gray-800 hover:underline"
            >
              ← Back to Sign In
            </button>
          </div>

          {isDev && (
            <div className="text-center mt-4 pt-4 border-t border-gray-200">
              <p className="text-xs text-gray-600">
                Powered by{" "}
                <span className="font-semibold text-primary">SynteraIQ</span>
                <span className="text-gray-500 ml-1">• AI Assistant Platform</span>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}