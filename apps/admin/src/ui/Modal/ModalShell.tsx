'use client';

import { ReactNode } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@synteraiq/design-system/shadcn/dialog';

interface ModalShellProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  headerIcon?: ReactNode;
  children: ReactNode; // body
  footer?: ReactNode;
  maxWidthClassName?: string; // override width if needed
}

export function ModalShell({
  open,
  onClose,
  title,
  description,
  headerIcon,
  children,
  footer,
  maxWidthClassName = 'sm:max-w-[650px]'
}: ModalShellProps) {
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className={`${maxWidthClassName} max-h-[85vh] overflow-y-auto p-0`}>
        <DialogHeader className="px-6 pt-6 pb-3">
          <div className="flex items-center gap-2">
            {headerIcon}
            <DialogTitle className="text-lg">{title}</DialogTitle>
          </div>
          {description ? (
            <DialogDescription className="text-xs">
              {description}
            </DialogDescription>
          ) : null}
        </DialogHeader>
        <div className="px-6 pb-6">
          {children}
        </div>
        {footer ? (
          <DialogFooter className="px-6 pb-6 pt-2">
            {footer}
          </DialogFooter>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}



