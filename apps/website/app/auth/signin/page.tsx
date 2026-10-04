"use client";

import { useEffect } from "react";

const adminSignIn = () => {
  const base =
    (typeof process !== "undefined" &&
      process.env.NEXT_PUBLIC_ADMIN_URL?.replace(/\/$/, "")) ||
    "http://localhost:3000";
  return `${base}/auth/signin`;
};

export default function SignInPage() {
  useEffect(() => {
    window.location.replace(adminSignIn());
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Redirecting to sign in...</p>
      </div>
    </div>
  );
} 