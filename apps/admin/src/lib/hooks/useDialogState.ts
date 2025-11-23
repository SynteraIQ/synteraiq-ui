/**
 * useDialogState Hook
 *
 * Centralized dialog state management with automatic cleanup
 * Prevents UI unresponsiveness by properly cleaning up state when dialogs close
 *
 * @example
 * ```tsx
 * const { isOpen, selectedItem, handleOpen, handleClose, handleDialogChange } = useDialogState<User>();
 *
 * // Open dialog with item
 * <Button onClick={() => handleOpen(user)}>Edit</Button>
 *
 * // Dialog with auto-cleanup
 * <EditDialog
 *   open={isOpen}
 *   onOpenChange={handleDialogChange}  // ✅ Auto cleanup on close
 *   user={selectedItem}
 * />
 * ```
 */

import { useState, useCallback } from 'react';

export interface DialogState<T = any> {
    isOpen: boolean;
    selectedItem: T | null;
    handleOpen: (item?: T) => void;
    handleClose: () => void;
    handleDialogChange: (open: boolean) => void;
    setSelectedItem: (item: T | null) => void;
}

export function useDialogState<T = any>(initialItem?: T | null): DialogState<T> {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<T | null>(initialItem ?? null);

    /**
     * Open dialog, optionally with a selected item
     */
    const handleOpen = useCallback((item?: T) => {
        if (item !== undefined) {
            setSelectedItem(item);
        }
        setIsOpen(true);
    }, []);

    /**
     * Close dialog and clear selected item (cleanup)
     */
    const handleClose = useCallback(() => {
        setIsOpen(false);
        setSelectedItem(null);  // ✅ Automatic cleanup
    }, []);

    /**
     * Handle dialog open/close state changes
     * Called by Dialog's onOpenChange prop
     */
    const handleDialogChange = useCallback((open: boolean) => {
        if (!open) {
            handleClose();  // ✅ Cleanup when closing
        } else {
            setIsOpen(true);
        }
    }, [handleClose]);

    return {
        isOpen,
        selectedItem,
        handleOpen,
        handleClose,
        handleDialogChange,
        setSelectedItem
    };
}

/**
 * Variant for dialogs without item selection (e.g., Create dialogs)
 */
export function useDialogToggle() {
    const [isOpen, setIsOpen] = useState(false);

    const handleOpen = useCallback(() => setIsOpen(true), []);
    const handleClose = useCallback(() => setIsOpen(false), []);

    const handleDialogChange = useCallback((open: boolean) => {
        setIsOpen(open);
    }, []);

    return {
        isOpen,
        handleOpen,
        handleClose,
        handleDialogChange
    };
}
