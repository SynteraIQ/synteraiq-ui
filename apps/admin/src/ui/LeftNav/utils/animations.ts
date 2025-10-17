/**
 * Animation utilities for LeftNav component
 * Provides smooth transitions for expand/collapse and other UI changes
 */

/**
 * CSS classes for expand/collapse animations
 */
export const expandCollapseClasses = {
  enter: 'transition-all duration-200 ease-out',
  enterFrom: 'opacity-0 max-h-0',
  enterTo: 'opacity-100 max-h-screen',
  leave: 'transition-all duration-150 ease-in',
  leaveFrom: 'opacity-100 max-h-screen',
  leaveTo: 'opacity-0 max-h-0',
};

/**
 * CSS classes for fade animations
 */
export const fadeClasses = {
  enter: 'transition-opacity duration-200 ease-out',
  enterFrom: 'opacity-0',
  enterTo: 'opacity-100',
  leave: 'transition-opacity duration-150 ease-in',
  leaveFrom: 'opacity-100',
  leaveTo: 'opacity-0',
};

/**
 * CSS classes for slide animations
 */
export const slideClasses = {
  enter: 'transition-transform duration-200 ease-out',
  enterFrom: 'transform -translate-x-2',
  enterTo: 'transform translate-x-0',
  leave: 'transition-transform duration-150 ease-in',
  leaveFrom: 'transform translate-x-0',
  leaveTo: 'transform -translate-x-2',
};

/**
 * Get animation class for expand/collapse state
 */
export function getExpandCollapseClass(isExpanded: boolean, isAnimating: boolean): string {
  if (!isAnimating) return '';
  
  if (isExpanded) {
    return 'animate-in slide-in-from-top-2 fade-in duration-200';
  }
  
  return 'animate-out slide-out-to-top-2 fade-out duration-150';
}

/**
 * Get hover animation class
 */
export function getHoverClass(isActive: boolean): string {
  if (isActive) return '';
  return 'transition-all duration-150 hover:translate-x-0.5';
}

/**
 * Get focus animation class
 */
export function getFocusClass(): string {
  return 'focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 transition-shadow';
}

