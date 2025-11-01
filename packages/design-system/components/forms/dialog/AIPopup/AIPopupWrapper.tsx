"use client";

import React, { useState, useEffect } from "react";
import { cn } from "../../../../utils";

export function isScreenSmallForDialog(width?: number): boolean {
        if (typeof window === 'undefined') {
            return false;
        }

        const screenWidth = width ?? window.innerWidth;
        return screenWidth < 1650;
    }

export const AIPopupWrapper = ({ children }: { children: React.ReactNode }) => {

    const [isSmall, setIsSmall] = useState(isScreenSmallForDialog());

    useEffect(() => {
        const handleResize = () => {
            setIsSmall(isScreenSmallForDialog());
        };

        window.addEventListener('resize', handleResize);
        handleResize();

        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    return (
        <div className={cn(!isSmall ? "justify-center" : "")}>
            <div className={cn(!isSmall ? "mx-auto pr-96 max-w-[1460px]" : "")}>
                {children}
            </div>

        </div>
    );
}
