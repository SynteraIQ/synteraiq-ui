"use client";

import { SizeMode } from "@/src/features/size-mode/provider/SizeModeContext";
import { useSizeMode } from "@/src/features/size-mode/provider/SizeModeContext";
import { beautifyText, Button } from "@synteraiq/design-system";
import { Laptop, LaptopMinimal, Smartphone } from "lucide-react";
import { useEffect } from "react";

export const SizeToggle: React.FC = () => {
    const { mode, setMode } = useSizeMode();
    const btn = 'rounded-lg border text-sm shadow-sm hover:opacity-90 transition';
    const active = 'bg-black text-white dark:bg-white dark:text-black';

    const isActive = (m: SizeMode) => mode === m;

    // Keyboard shortcut
    useEffect(() => {
        const handleKeyPress = (e: KeyboardEvent) => {
            // Ctrl/Cmd + Shift + D for density toggle
            if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'D') {
                e.preventDefault();
                // Cycle through modes
                const modes: SizeMode[] = ['large', 'medium', 'small'];
                const currentIndex = modes.indexOf(mode);
                const nextIndex = (currentIndex + 1) % modes.length;
                setMode(modes[nextIndex]);
            }
        };

        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, [mode]);


    const ModeButton = ({ mode, onClick, icon, label }: { mode: SizeMode; onClick: (m: SizeMode) => void, icon: React.ReactNode, label: string }) => (
        <Button
            aria-pressed={isActive(mode)}
            onClick={() => onClick(mode)}
            className={`${btn} ${isActive(mode) ? active : ''}`}
            variant="outline"
            size="xs"
            title={label}
        >
            {icon}
        </Button>
    );

    return (
        <div className="flex gap-1 bg-background p-1 rounded-lg border border-border">
            <ModeButton mode="large" onClick={setMode} icon={<LaptopMinimal className="w-4 h-4" />} label="Dense" />
            <ModeButton mode="medium" onClick={setMode} icon={<Laptop className="w-4 h-4" />} label="Comfortable" />
            <ModeButton mode="small" onClick={setMode} icon={<Smartphone className="w-4 h-4" />} label="Compact" />
        </div>
    );
};