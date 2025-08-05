export const isMobile = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < 640; // sm breakpoint
};