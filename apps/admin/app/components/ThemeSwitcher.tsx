"use client";

import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";

interface ThemeSwitcherProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  variant?: "floating" | "inline";
}

export function ThemeSwitcher({ 
  className = "", 
  size = "md", 
  variant = "floating" 
}: ThemeSwitcherProps) {
  const { theme, setTheme, resolvedTheme } = useTheme();

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-10 h-10", 
    lg: "w-12 h-12"
  };

  const iconSizes = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6"
  };

  const baseClasses = `p-2 rounded-full bg-muted hover:bg-muted/80 transition-colors duration-200 text-muted-foreground hover:text-foreground ${sizeClasses[size]} ${className}`;

  const floatingClasses = variant === "floating" 
    ? "absolute top-6 right-6 z-10" 
    : "";

  return (
    <button
      onClick={toggleTheme}
      className={`${baseClasses} ${floatingClasses}`}
      aria-label="Toggle theme"
      title={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
    >
      {resolvedTheme === 'dark' ? (
        <Sun className={iconSizes[size]} />
      ) : (
        <Moon className={iconSizes[size]} />
      )}
    </button>
  );
} 