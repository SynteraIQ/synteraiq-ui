import { useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';

interface NavItem {
  key: string;
  href: string;
  disabled?: boolean;
}

interface UseKeyboardNavigationProps {
  items: NavItem[];
  isEnabled?: boolean;
  onEscape?: () => void;
}

/**
 * Hook to add keyboard navigation to nav items
 * - Arrow Up/Down: Navigate between items
 * - Enter: Activate current item
 * - Escape: Close/collapse
 */
export function useKeyboardNavigation({
  items,
  isEnabled = true,
  onEscape,
}: UseKeyboardNavigationProps) {
  const router = useRouter();
  const focusedIndexRef = useRef<number>(-1);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!isEnabled || items.length === 0) return;

      const enabledItems = items.filter((item) => !item.disabled);
      if (enabledItems.length === 0) return;

      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          focusedIndexRef.current = Math.min(
            focusedIndexRef.current + 1,
            enabledItems.length - 1
          );
          // Focus the element
          const nextElement = document.querySelector(
            `[data-nav-key="${enabledItems[focusedIndexRef.current].key}"]`
          ) as HTMLElement;
          nextElement?.focus();
          break;

        case 'ArrowUp':
          event.preventDefault();
          focusedIndexRef.current = Math.max(focusedIndexRef.current - 1, 0);
          // Focus the element
          const prevElement = document.querySelector(
            `[data-nav-key="${enabledItems[focusedIndexRef.current].key}"]`
          ) as HTMLElement;
          prevElement?.focus();
          break;

        case 'Enter':
          event.preventDefault();
          if (focusedIndexRef.current >= 0 && focusedIndexRef.current < enabledItems.length) {
            const item = enabledItems[focusedIndexRef.current];
            router.push(item.href);
          }
          break;

        case 'Escape':
          event.preventDefault();
          onEscape?.();
          break;

        case 'Home':
          event.preventDefault();
          focusedIndexRef.current = 0;
          const firstElement = document.querySelector(
            `[data-nav-key="${enabledItems[0].key}"]`
          ) as HTMLElement;
          firstElement?.focus();
          break;

        case 'End':
          event.preventDefault();
          focusedIndexRef.current = enabledItems.length - 1;
          const lastElement = document.querySelector(
            `[data-nav-key="${enabledItems[enabledItems.length - 1].key}"]`
          ) as HTMLElement;
          lastElement?.focus();
          break;

        default:
          break;
      }
    },
    [items, isEnabled, router, onEscape]
  );

  useEffect(() => {
    if (!isEnabled) return;

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown, isEnabled]);

  return {
    focusedIndex: focusedIndexRef.current,
  };
}

