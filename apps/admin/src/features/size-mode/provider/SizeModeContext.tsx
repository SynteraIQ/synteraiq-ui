
"use client";
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';


export type SizeMode = 'small' | 'medium' | 'large';


type Ctx = {
    mode: SizeMode;
    setMode: (m: SizeMode) => void;
};


const SizeModeContext = createContext<Ctx | null>(null);


export function useSizeMode() {
    const ctx = useContext(SizeModeContext);
    if (!ctx) throw new Error('useSizeMode must be used within <SizeModeProvider>');
    return ctx;
}


export const SizeModeProvider: React.FC<{
    defaultMode?: SizeMode;
    children: React.ReactNode;
}> = ({ defaultMode = 'medium', children }) => {
    const [mode, setMode] = useState<SizeMode>(() => {
        const saved = typeof window !== 'undefined' ? window.localStorage.getItem('size-mode') as SizeMode | null : null;
        return saved ?? defaultMode;
    });


    useEffect(() => {
        if (typeof document !== 'undefined') {
            document.documentElement.setAttribute('data-size', mode);
            window.localStorage.setItem('size-mode', mode);
        }
    }, [mode]);


    const value = useMemo(() => ({ mode, setMode }), [mode]);
    return <SizeModeContext.Provider value={value}>{children}</SizeModeContext.Provider>;
};
