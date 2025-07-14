'use client';

import { useState } from "react";
import { Button } from "@ui/button";
import { Input } from "@ui/input";
import { ThemeSwitcher } from "../../components/ThemeSwitcher";

// Icon SVGs for providers
const GitHubIcon = () => (
  <svg width="20" height="20" fill="none" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2C6.477 2 2 6.484 2 12.021c0 4.428 2.865 8.184 6.839 9.504.5.092.682-.217.682-.483 0-.237-.009-.868-.014-1.703-2.782.605-3.369-1.342-3.369-1.342-.454-1.155-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.004.07 1.532 1.032 1.532 1.032.892 1.53 2.341 1.088 2.91.832.091-.647.35-1.088.636-1.339-2.221-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.025A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.295 2.748-1.025 2.748-1.025.546 1.378.202 2.397.1 2.65.64.7 1.028 1.595 1.028 2.688 0 3.847-2.337 4.695-4.566 4.944.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.749 0 .268.18.58.688.482C19.138 20.2 22 16.448 22 12.021 22 6.484 17.523 2 12 2Z"/></svg>
);
const GitLabIcon = () => (
  <svg width="20" height="20" fill="none" viewBox="0 0 24 24"><path fill="#FC6D26" d="M21.94 13.34l-2.13-6.56a1.13 1.13 0 0 0-2.15-.06l-1.7 4.98H8.04l-1.7-4.98a1.13 1.13 0 0 0-2.15.06l-2.13 6.56a1.13 1.13 0 0 0 .41 1.27l8.47 6.16a1.13 1.13 0 0 0 1.34 0l8.47-6.16a1.13 1.13 0 0 0 .41-1.27Z"/></svg>
);
const BitbucketIcon = () => (
  <svg width="20" height="20" fill="none" viewBox="0 0 24 24"><path fill="#2684FF" d="M2.003 4.884A.997.997 0 0 1 2.99 4h18.02a.997.997 0 0 1 .987.884l1.99 14.01A1 1 0 0 1 23 20H1a1 1 0 0 1-.987-1.106l1.99-14.01ZM12 17.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"/></svg>
);
const GoogleIcon = () => (
  <svg width="20" height="20" fill="none" viewBox="0 0 24 24"><g><path fill="#4285F4" d="M21.805 12.23c0-.638-.057-1.252-.163-1.84H12v3.48h5.54a4.73 4.73 0 0 1-2.05 3.11v2.58h3.31c1.94-1.79 3.05-4.43 3.05-7.33Z"/><path fill="#34A853" d="M12 22c2.7 0 4.97-.89 6.63-2.41l-3.31-2.58c-.92.62-2.09.99-3.32.99-2.55 0-4.71-1.72-5.48-4.03H3.1v2.53A9.99 9.99 0 0 0 12 22Z"/><path fill="#FBBC05" d="M6.52 13.97A5.99 5.99 0 0 1 6.13 12c0-.68.12-1.34.33-1.97V7.5H3.1A9.99 9.99 0 0 0 2 12c0 1.64.39 3.19 1.1 4.5l3.42-2.53Z"/><path fill="#EA4335" d="M12 6.5c1.47 0 2.78.51 3.81 1.5l2.85-2.85C16.97 3.89 14.7 3 12 3A9.99 9.99 0 0 0 3.1 7.5l3.42 2.53C7.29 8.22 9.45 6.5 12 6.5Z"/></g></svg>
);

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative">
      {/* Theme Switcher */}
      <ThemeSwitcher variant="floating" />

      <div className="w-full max-w-xl px-4">
        <h1 className="text-3xl font-semibold mb-8 text-foreground">Sign In to SynteraIQ</h1>
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <Button variant="outline" className="flex-1 flex items-center justify-center gap-2 border-border" type="button">
            <GitHubIcon />
            GitHub
          </Button>
          <Button variant="outline" className="flex-1 flex items-center justify-center gap-2 border-border" type="button">
            <GitLabIcon />
            GitLab
          </Button>
          <Button variant="outline" className="flex-1 flex items-center justify-center gap-2 border-border" type="button">
            <BitbucketIcon />
            Bitbucket
          </Button>
          <Button variant="outline" className="flex-1 flex items-center justify-center gap-2 border-border" type="button">
            <GoogleIcon />
            Google
          </Button>
        </div>
        <div className="flex items-center mb-6">
          <div className="flex-1 h-px bg-border" />
          <span className="mx-4 text-muted-foreground">or</span>
          <div className="flex-1 h-px bg-border" />
        </div>
        <form className="space-y-4 mb-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-1 text-foreground">Email</label>
            <Input
              id="email"
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
              required
              className="w-full"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium mb-1 text-foreground">Password</label>
            <Input
              id="password"
              type="password"
              placeholder="correct horse battery staple"
              value={password}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
              required
              className="w-full"
            />
          </div>
          <Button type="submit" className="w-full bg-black text-white hover:bg-gray-900 text-base font-medium py-2">Sign in</Button>
        </form>
        <div className="flex flex-col gap-2 text-sm text-muted-foreground">
         {/* <a href="#" className="text-purple-700 underline">Sign in with SSO</a> */}
          <span>
            Need an account?{' '}
            <a href="/auth/register" className="text-[#a259ff] underline">Sign up</a>
          </span>
          <span>
            Forgot your password?{' '}
            <a href="/auth/reset" className="text-[#a259ff] underline">Reset it</a>
          </span>
        </div>
      </div>
    </div>
  );
} 