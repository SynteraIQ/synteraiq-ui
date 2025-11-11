'use client';

import React from 'react';
import { Button } from '../../shared/ui';
import { useDynamicFormContext } from '../context/DynamicFormContext';

type BaseButtonProps = React.ComponentProps<typeof Button>;

export interface DynamicFormButtonProps extends BaseButtonProps {
  actionName: string;
}

export function DynamicFormButton({ actionName, onClick, ...buttonProps }: DynamicFormButtonProps) {
  const { handleAction } = useDynamicFormContext();

  const handleClick: React.MouseEventHandler<HTMLButtonElement> = (event) => {
    onClick?.(event);
    if (event.defaultPrevented) {
      return;
    }
    event.preventDefault();
    handleAction(actionName);
  };

  return (
    <Button {...buttonProps} onClick={handleClick} />
  );
}
