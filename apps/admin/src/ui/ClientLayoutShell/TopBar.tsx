'use client';

export function TopBar() {
  // Minimal top bar - all navigation in left nav
  return (
    <header className="flex items-center justify-between px-6 py-2.5 bg-background/95 backdrop-blur-sm border-b border-border/50">
        {/* Left: Empty - Clean minimal design */}
        <div className="flex items-center">
        </div>

        {/* Right: Empty - All navigation is in left nav */}
        <div className="flex items-center">
        </div>
    </header>
  );
} 
