
"use client";
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';


export type SizeMode = 'small' | 'medium' | 'large';


type Ctx = {
    mode: SizeMode;
    setMode: (m: SizeMode) => void;
};


const SizeModeContext = createContext<Ctx | null>(null);

// Function to identify default value based on screen size
// 14 inch screens typically have ~1920x1080 resolution or less
// We check viewport width to determine if it's a small screen
const identifyDefaultValue = (): SizeMode => {
    if (typeof window === 'undefined') return 'medium';


    // TODO: VALIDATE IF THE CLIENT WANTS TO USE THE LAST SET MODE, OR IF THEY WANT TO USE THE AUTO SET MODE
    // // Check if there's a saved preference first
    // const saved = window.localStorage.getItem('size-mode') as SizeMode | null;
    // if (saved) return saved;

    // Get the viewport width
    const viewportWidth = window.innerWidth;

    // 14 inch laptops typically have screen width <= 1366px in full screen
    // or window width < 1400px when accounting for browser chrome
    if (viewportWidth <= 1400) {
        return 'small'; // Compact mode for small screens
    } else if (viewportWidth <= 1920) {
        return 'medium'; // Medium for standard screens
    } else {
        return 'large'; // Large for bigger monitors
    }
};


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
        // Use identifyDefaultValue on first load to check screen size
        return identifyDefaultValue();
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
