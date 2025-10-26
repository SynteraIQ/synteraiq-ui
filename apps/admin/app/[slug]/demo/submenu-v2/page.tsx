/**
 * PlaybookSubNavWithDropdown Demo Page
 * 
 * Preview the new two-level submenu before applying to CapEx
 */

'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { PlaybookSubNavWithDropdown } from '@synteraiq/design-system';
import { CAPEX_SUBMENU_TABS_V2 } from '@/src/config/playbook-navigation-v2';

export default function SubmenuV2DemoPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (
    <div className="min-h-screen bg-background">
      {/* Demo Submenu */}
      <PlaybookSubNavWithDropdown
        playbook={{
          name: 'AI CapEx Assistant',
          slug: 'capex',
          color: '#8b5cf6'
        }}
        tabs={CAPEX_SUBMENU_TABS_V2}
        baseHref="/beezops/demo/submenu-v2"
        currentPath={pathname}
        queryParams={searchParams}
        onNavigate={(path) => router.push(path)}
      />

      {/* Demo Content */}
      <div className="p-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <div>
            <h1 className="text-2xl font-bold">Two-Level Submenu Demo</h1>
            <p className="text-muted-foreground mt-2">
              Preview of the new PlaybookSubNavWithDropdown component
            </p>
          </div>

          <div className="border border-border rounded-lg p-6 space-y-4">
            <h2 className="text-lg font-semibold">✨ New Design</h2>
            <div className="space-y-2 text-sm">
              <p><strong>Before:</strong> 12 flat tabs (overwhelming)</p>
              <p><strong>After:</strong> 7 tabs (6 direct + 1 dropdown)</p>
            </div>
          </div>

          <div className="border border-border rounded-lg p-6 space-y-4">
            <h2 className="text-lg font-semibold">🎯 Direct Link Tabs</h2>
            <ul className="space-y-1 text-sm list-disc list-inside">
              <li>AI Insights</li>
              <li>Projects</li>
              <li>Proposals</li>
              <li>Approvals</li>
              <li>Cross-Utilization</li>
              <li>Upload</li>
            </ul>
          </div>

          <div className="border border-border rounded-lg p-6 space-y-4">
            <h2 className="text-lg font-semibold">📁 Configuration Dropdown</h2>
            <ul className="space-y-1 text-sm list-disc list-inside">
              <li>AOP Upload</li>
              <li>Approval Chains</li>
              <li>Approval Thresholds</li>
              <li>Workflow Definitions</li>
              <li>Workflow Runs</li>
              <li>Ask AI</li>
            </ul>
          </div>

          <div className="border border-border rounded-lg p-6 space-y-4">
            <h2 className="text-lg font-semibold">💡 Try It</h2>
            <div className="space-y-2 text-sm">
              <p>1. Click "Configuration" in the submenu above</p>
              <p>2. See the dropdown menu appear</p>
              <p>3. Hover over items to see descriptions</p>
              <p>4. Click outside to close</p>
              <p>5. Notice active state highlighting</p>
            </div>
          </div>

          <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-6 space-y-2">
            <h2 className="text-lg font-semibold text-blue-900 dark:text-blue-100">
              📋 Current Path
            </h2>
            <code className="text-sm text-blue-700 dark:text-blue-300 block">
              {pathname}
            </code>
          </div>

          <div className="bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-green-900 dark:text-green-100 mb-2">
              ✅ Ready to Apply?
            </h2>
            <p className="text-sm text-green-700 dark:text-green-300">
              If this looks good, we can replace the existing PlaybookSubNav in all CapEx pages with this new component.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

