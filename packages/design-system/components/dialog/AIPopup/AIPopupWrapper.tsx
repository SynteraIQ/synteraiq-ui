"use client";

import React from "react";
import { cn } from "../../../utils";

export function isScreenSmallForDialog(width?: number): boolean {
        if (typeof window === 'undefined') {
            return false;
        }

        const screenWidth = width ?? window.innerWidth;
        return screenWidth < 1650;
    }

export const AIPopupWrapper = ({ children }: { children: React.ReactNode }) => {

    

    const isSmall = isScreenSmallForDialog();

    return (
        <div className={cn(!isSmall ? "justify-center" : "")}>
            <div className={cn(!isSmall ? "mx-auto pr-96 max-w-[1460px]" : "")}>
                {children}
            </div>

        </div>
    );
}
