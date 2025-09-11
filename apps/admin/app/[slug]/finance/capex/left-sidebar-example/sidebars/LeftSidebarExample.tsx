export const LeftExampleSidebar = () => {
    return (
        <div className="p-4 space-y-4">
            {/* Department Header */}
            <div className="space-y-3">
                <div className="flex items-center gap-2">
                    <div className="flex items-center">
                        <span className="text-lg font-bold">
                            <span className="text-blue-600">G</span>
                            <span className="text-red-600">M</span>
                            <span className="text-yellow-600">R</span>
                        </span>
                        <span className="mx-2 text-muted-foreground">|</span>
                        <span className="text-lg font-bold">
                            <span className="text-blue-600">G</span>
                            <span className="text-red-600">E</span>
                            <span className="text-green-600">M</span>
                            <span className="text-blue-600">S</span>
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-1">
                    <span className="text-sm text-yellow-600 font-medium">Welcome Ginn</span>
                    <span className="text-sm text-muted-foreground">Department</span>
                </div>

                {/* Action Icons */}
                <div className="flex gap-1">
                    <button className="p-1.5 hover:bg-accent rounded-md transition-colors">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" strokeWidth="2" />
                        </svg>
                    </button>
                    <button className="p-1.5 hover:bg-accent rounded-md transition-colors">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" strokeWidth="2" />
                        </svg>
                    </button>
                    <button className="p-1.5 bg-foreground text-background rounded-md hover:opacity-90 transition-opacity">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-border" />

            {/* AGL System Section */}
            <div className="space-y-3">
                <h3 className="text-sm font-semibold text-foreground">AGL System</h3>

                <div className="space-y-1">
                    <p className="text-xs text-muted-foreground font-medium">Topics:</p>
                    <ul className="space-y-2 ml-4">
                        <li className="flex items-start gap-2">
                            <span className="text-xs mt-0.5">•</span>
                            <span className="text-xs text-muted-foreground">Asset Lifecycle Management</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-xs mt-0.5">•</span>
                            <span className="text-xs text-muted-foreground">Governance & Compliance</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-xs mt-0.5">•</span>
                            <span className="text-xs text-muted-foreground">Equipment Management</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-xs mt-0.5">•</span>
                            <span className="text-xs text-muted-foreground">Maintenance Scheduling</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-xs mt-0.5">•</span>
                            <span className="text-xs text-muted-foreground">System Integration & APIs</span>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
};