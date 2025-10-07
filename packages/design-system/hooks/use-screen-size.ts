"use client";

import { useState, useEffect } from "react";

/**
 * Screen size breakpoint types based on Tailwind defaults
 * - sm: >= 640px
 * - md: >= 768px
 * - lg: >= 1024px
 * - xl: >= 1280px
 * - 2xl: >= 1536px
 */
export type ScreenSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

/**
 * Hook to detect current screen size based on Tailwind breakpoints
 *
 * @returns Current screen size: "xs" | "sm" | "md" | "lg" | "xl" | "2xl"
 *
 * @example
 * ```tsx
 * const screenSize = useScreenSize();
 *
 * if (screenSize === "xs" || screenSize === "sm") {
 *   return <MobileLayout />;
 * }
 * ```
 */
export function useScreenSize(): ScreenSize {
  const [screenSize, setScreenSize] = useState<ScreenSize>("lg");

  useEffect(() => {
    const updateScreenSize = () => {
      const width = window.innerWidth;
      if (width >= 1536) {
        setScreenSize("2xl");
      } else if (width >= 1280) {
        setScreenSize("xl");
      } else if (width >= 1024) {
        setScreenSize("lg");
      } else if (width >= 768) {
        setScreenSize("md");
      } else if (width >= 640) {
        setScreenSize("sm");
      } else {
        setScreenSize("xs");
      }
    };

    // Initial check
    updateScreenSize();

    // Add event listener
    window.addEventListener("resize", updateScreenSize);

    return () => window.removeEventListener("resize", updateScreenSize);
  }, []);

  return screenSize;
}
