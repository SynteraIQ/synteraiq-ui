"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
/**
 * Legacy OAuth/SSO redirect URL. Microsoft/Azure SSO has been removed; send users to sign-in.
 */
export default function AuthRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace(
      "/auth/signin?message=" +
        encodeURIComponent("Sign in with email and password. SSO is not enabled for this deployment.")
    );
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center max-w-md mx-auto p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-6" />
        <h2 className="text-xl font-semibold text-gray-900 mb-3">Redirecting</h2>
        <p className="text-gray-600 text-sm">Taking you to sign in…</p>
      </div>
    </div>
  );
}
