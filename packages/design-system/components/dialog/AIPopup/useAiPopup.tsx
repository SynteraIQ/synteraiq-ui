'use client';

import React from 'react';

export const useAIPopup = () => {
    const [isOpen, setIsOpen] = React.useState(false);
    const [isFloating, setIsFloating] = React.useState(false);
    const appendMessage = (message: string, role: 'user' | 'assistant') => {

    }
    const sendMessage = () => {

    }
    return {
        isOpen,
        setIsOpen,
        isFloating,
        setIsFloating,
        appendMessage,
        sendMessage
    };
};