'use client';

import React from 'react';

export const useAIPopup = () => {
    const [isOpen, setIsOpen] = React.useState(false);
    const [isFloating, setIsFloating] = React.useState(false);
    return {
        isOpen,
        setIsOpen,
        isFloating,
        setIsFloating
    };
};