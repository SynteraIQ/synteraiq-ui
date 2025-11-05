/**
 * Safe Dialog Types - Prevents dialog cleanup issues at compile time
 *
 * Usage:
 *   import { createDialogCleanupHandler } from '@/src/shared/types/dialog-safe';
 *
 *   const handleDialogChange = createDialogCleanupHandler(
 *     setIsOpen,
 *     () => setSelectedItem(null)  // ✅ Forced to provide cleanup
 *   );
 */

/**
 * Creates a type-safe dialog cleanup handler
 * Forces you to provide cleanup logic at compile time
 *
 * @param setOpen - State setter for dialog open state
 * @param cleanup - Cleanup function to run when dialog closes
 * @returns Handler function for Dialog onOpenChange
 *
 * @example
 * ```typescript
 * const [isOpen, setIsOpen] = useState(false);
 * const [selectedUser, setSelectedUser] = useState<User | null>(null);
 *
 * const handleDialogChange = createDialogCleanupHandler(
 *   setIsOpen,
 *   () => setSelectedUser(null)  // ✅ Must provide cleanup
 * );
 *
 * <Dialog onOpenChange={handleDialogChange} />
 * ```
 */
export function createDialogCleanupHandler(
  setOpen: (open: boolean) => void,
  cleanup: () => void
): (open: boolean) => void {
  return (open: boolean) => {
    setOpen(open);
    if (!open) {
      cleanup();  // ✅ Cleanup is mandatory
    }
  };
}

/**
 * Creates a type-safe dialog cleanup handler with multiple cleanup functions
 *
 * @param setOpen - State setter for dialog open state
 * @param cleanupFns - Array of cleanup functions to run when dialog closes
 * @returns Handler function for Dialog onOpenChange
 *
 * @example
 * ```typescript
 * const handleDialogChange = createDialogCleanupHandlerMulti(
 *   setIsOpen,
 *   [
 *     () => setSelectedUser(null),
 *     () => setFormData({}),
 *     () => reset()  // React Hook Form reset
 *   ]
 * );
 * ```
 */
export function createDialogCleanupHandlerMulti(
  setOpen: (open: boolean) => void,
  cleanupFns: Array<() => void>
): (open: boolean) => void {
  return (open: boolean) => {
    setOpen(open);
    if (!open) {
      cleanupFns.forEach(fn => fn());  // Run all cleanup functions
    }
  };
}

/**
 * Type guard to check if a handler is a cleanup handler
 * Useful for runtime validation in development
 */
export function isCleanupHandler(handler: any): handler is (open: boolean) => void {
  return typeof handler === 'function' && handler.length === 1;
}

/**
 * Development-only validator for dialog handlers
 * Logs warnings if handler looks like direct setState
 *
 * @param handler - The handler to validate
 * @param context - Context string for better error messages (e.g., "EditUserDialog")
 *
 * @example
 * ```typescript
 * if (process.env.NODE_ENV === 'development') {
 *   validateDialogHandler(onOpenChange, 'EditUserDialog');
 * }
 * ```
 */
export function validateDialogHandler(
  handler: (open: boolean) => void,
  context?: string
): void {
  if (process.env.NODE_ENV !== 'development') {
    return;
  }

  const handlerName = handler.name;

  // Warn if using direct setState
  if (handlerName.startsWith('set')) {
    const contextStr = context ? ` in ${context}` : '';
    console.warn(
      `⚠️ Dialog cleanup warning${contextStr}: ` +
      `onOpenChange is using direct setState (${handlerName}). ` +
      `This can cause memory leaks and UI unresponsiveness. ` +
      `Use handleDialogChange from useDialogState or createDialogCleanupHandler instead.`
    );
  }

  // Warn if handler name doesn't suggest cleanup
  const validNames = ['handleDialogChange', 'handleClose', 'handleDialogClose', 'onOpenChange'];
  const isValidName = validNames.some(name => handlerName.includes(name));

  if (!isValidName && handlerName) {
    const contextStr = context ? ` in ${context}` : '';
    console.info(
      `ℹ️ Dialog handler${contextStr}: ` +
      `Handler name "${handlerName}" doesn't follow naming convention. ` +
      `Consider using: handleDialogChange, handleClose, or handleDialogClose`
    );
  }
}
