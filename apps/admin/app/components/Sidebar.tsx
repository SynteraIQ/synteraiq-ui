'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  Building2,
  Users,
  Settings,
  CreditCard,
  Bot,
  Plus,
  FileText,
  Upload,
  MessageSquare,
  Shield
} from 'lucide-react';
import { useOrgAssistant } from '../context/OrgAssistantContext';

interface SidebarProps {
  level: 'account' | 'organization' | 'assistant' | 'region';
  orgId?: string;
  assistantId?: string;
  regionId?: string;
}

export default function Sidebar({ level, orgId, assistantId, regionId }: SidebarProps) {
  const pathname = usePathname();
  const { organizations, assistants, regions } = useOrgAssistant();

  const isActive = (path: string) => pathname === path;
  const isActiveStartsWith = (path: string) => pathname.startsWith(path);

  const renderAccountSidebar = () => (
    <div className="space-y-2">
      <Link
        href="/dashboard"
        className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${isActive('/dashboard')
            ? 'bg-[#a259ff] text-white'
            : 'text-gray-600 hover:bg-gray-100'
          }`}
      >
        <BarChart3 className="w-4 h-4" />
        Overview
      </Link>
      <Link
        href="/dashboard/organizations"
        className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${isActive('/dashboard/organizations')
            ? 'bg-[#a259ff] text-white'
            : 'text-gray-600 hover:bg-gray-100'
          }`}
      >
        <Building2 className="w-4 h-4" />
        Organizations
      </Link>
      <Link
        href="/dashboard/settings"
        className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${isActive('/dashboard/settings')
            ? 'bg-[#a259ff] text-white'
            : 'text-gray-600 hover:bg-gray-100'
          }`}
      >
        <Settings className="w-4 h-4" />
        Settings
      </Link>
      <Link
        href="/account/plans"
        className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${isActive('/account/plans')
            ? 'bg-[#a259ff] text-white'
            : 'text-gray-600 hover:bg-gray-100'
          }`}
      >
        <CreditCard className="w-4 h-4" />
        Subscription Plans
      </Link>

      {/* Admin Section */}
      <div className="pt-4 border-t border-gray-200">
        <div className="mb-2 px-3">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Admin
          </h3>
        </div>
        <div className="space-y-1">
          <Link
            href="/admin/users"
            className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${isActive('/admin/users')
                ? 'bg-[#a259ff] text-white'
                : 'text-gray-600 hover:bg-gray-100'
              }`}
          >
            <Users className="w-4 h-4" />
            Users
          </Link>
          <Link
            href="/admin/organizations"
            className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${isActive('/admin/organizations')
                ? 'bg-[#a259ff] text-white'
                : 'text-gray-600 hover:bg-gray-100'
              }`}
          >
            <Building2 className="w-4 h-4" />
            Organizations
          </Link>
          <Link
            href="/admin/pricing"
            className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${isActive('/admin/pricing')
                ? 'bg-[#a259ff] text-white'
                : 'text-gray-600 hover:bg-gray-100'
              }`}
          >
            <CreditCard className="w-4 h-4" />
            Pricing
          </Link>
        </div>
      </div>
    </div>
  );

  const renderOrganizationSidebar = () => {
    const currentOrg = organizations.find(o => o.id === orgId);

    return (
      <div className="space-y-2">
        <Link
          href={`/dashboard/${orgId}`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${isActive(`/dashboard/${orgId}`)
              ? 'bg-[#a259ff] text-white'
              : 'text-gray-600 hover:bg-gray-100'
            }`}
        >
          <BarChart3 className="w-4 h-4" />
          Dashboard
        </Link>
        <Link
          href={`/dashboard/${orgId}/users`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${isActive(`/dashboard/${orgId}/users`)
              ? 'bg-[#a259ff] text-white'
              : 'text-gray-600 hover:bg-gray-100'
            }`}
        >
          <Users className="w-4 h-4" />
          Users
        </Link>
        <Link
          href={`/dashboard/${orgId}/assistants`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${isActive(`/dashboard/${orgId}/assistants`)
              ? 'bg-[#a259ff] text-white'
              : 'text-gray-600 hover:bg-gray-100'
            }`}
        >
          <Bot className="w-4 h-4" />
          Manage Assistants
        </Link>
        <Link
          href={`/dashboard/${orgId}/assistants/create`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${isActive(`/dashboard/${orgId}/assistants/create`)
              ? 'bg-[#a259ff] text-white'
              : 'text-gray-600 hover:bg-gray-100'
            }`}
        >
          <Plus className="w-4 h-4" />
          Create Assistant
        </Link>
        <Link
          href={`/dashboard/${orgId}/settings`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${isActive(`/dashboard/${orgId}/settings`)
              ? 'bg-[#a259ff] text-white'
              : 'text-gray-600 hover:bg-gray-100'
            }`}
        >
          <Settings className="w-4 h-4" />
          Organization Settings
        </Link>
      </div>
    );
  };

  const renderAssistantSidebar = () => {
    const currentOrg = organizations.find(o => o.id === orgId);
    const currentAssistant = assistants.find(a => a.id === assistantId);

    return (
      <div className="space-y-2">
        <Link
          href={`/dashboard/${orgId}/assistants/${assistantId}`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${isActive(`/dashboard/${orgId}/assistants/${assistantId}`)
              ? 'bg-[#a259ff] text-white'
              : 'text-gray-600 hover:bg-gray-100'
            }`}
        >
          <BarChart3 className="w-4 h-4" />
          Dashboard
        </Link>
        <Link
          href={`/dashboard/${orgId}/assistants/${assistantId}/users`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${isActive(`/dashboard/${orgId}/assistants/${assistantId}/users`)
              ? 'bg-[#a259ff] text-white'
              : 'text-gray-600 hover:bg-gray-100'
            }`}
        >
          <Users className="w-4 h-4" />
          Users
        </Link>
        <Link
          href={`/dashboard/${orgId}/assistants/${assistantId}/aop`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${isActive(`/dashboard/${orgId}/assistants/${assistantId}/aop`)
              ? 'bg-[#a259ff] text-white'
              : 'text-gray-600 hover:bg-gray-100'
            }`}
        >
          <FileText className="w-4 h-4" />
          AOP Planning
        </Link>
        <Link
          href={`/dashboard/${orgId}/assistants/${assistantId}/proposals`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${isActive(`/dashboard/${orgId}/assistants/${assistantId}/proposals`)
              ? 'bg-[#a259ff] text-white'
              : 'text-gray-600 hover:bg-gray-100'
            }`}
        >
          <Upload className="w-4 h-4" />
          CapEx Proposals
        </Link>
        <Link
          href={`/dashboard/${orgId}/assistants/${assistantId}/projects`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${isActive(`/dashboard/${orgId}/assistants/${assistantId}/projects`)
              ? 'bg-[#a259ff] text-white'
              : 'text-gray-600 hover:bg-gray-100'
            }`}
        >
          <BarChart3 className="w-4 h-4" />
          Projects
        </Link>
        <Link
          href={`/dashboard/${orgId}/assistants/${assistantId}/chat`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${isActive(`/dashboard/${orgId}/assistants/${assistantId}/chat`)
              ? 'bg-[#a259ff] text-white'
              : 'text-gray-600 hover:bg-gray-100'
            }`}
        >
          <MessageSquare className="w-4 h-4" />
          Chat
        </Link>
        <Link
          href={`/dashboard/${orgId}/assistants/${assistantId}/settings`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${isActive(`/dashboard/${orgId}/assistants/${assistantId}/settings`)
              ? 'bg-[#a259ff] text-white'
              : 'text-gray-600 hover:bg-gray-100'
            }`}
        >
          <Settings className="w-4 h-4" />
          Assistant Settings
        </Link>
      </div>
    );
  };

  const renderRegionSidebar = () => {
    const currentOrg = organizations.find(o => o.id === orgId);
    const currentRegion = regions.find(r => r.id === regionId && r.orgId === orgId);
    return (
      <div className="space-y-2">
        <Link
          href={`/dashboard/${orgId}/regions/${regionId}`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${isActive(`/dashboard/${orgId}/regions/${regionId}`)
              ? 'bg-[#a259ff] text-white'
              : 'text-gray-600 hover:bg-gray-100'
            }`}
        >
          <BarChart3 className="w-4 h-4" />
          Region Dashboard
        </Link>
        <Link
          href={`/dashboard/${orgId}/regions/${regionId}/assistants`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${isActive(`/dashboard/${orgId}/regions/${regionId}/assistants`)
              ? 'bg-[#a259ff] text-white'
              : 'text-gray-600 hover:bg-gray-100'
            }`}
        >
          <Bot className="w-4 h-4" />
          Region Assistants
        </Link>
        <Link
          href={`/dashboard/${orgId}/regions/${regionId}/users`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${isActive(`/dashboard/${orgId}/regions/${regionId}/users`)
              ? 'bg-[#a259ff] text-white'
              : 'text-gray-600 hover:bg-gray-100'
            }`}
        >
          <Users className="w-4 h-4" />
          Region Users
        </Link>
        <Link
          href={`/dashboard/${orgId}/regions/${regionId}/settings`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${isActive(`/dashboard/${orgId}/regions/${regionId}/settings`)
              ? 'bg-[#a259ff] text-white'
              : 'text-gray-600 hover:bg-gray-100'
            }`}
        >
          <Settings className="w-4 h-4" />
          Region Settings
        </Link>
      </div>
    );
  };

  return (
    <div className="w-64 bg-white border-r border-gray-200 p-4">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900">
          {level === 'account' && 'Account'}
          {level === 'organization' && 'Organization'}
          {level === 'assistant' && 'Assistant'}
          {level === 'region' && 'Region'}
        </h2>
      </div>

      {level === 'account' && renderAccountSidebar()}
      {level === 'organization' && renderOrganizationSidebar()}
      {level === 'assistant' && renderAssistantSidebar()}
      {level === 'region' && renderRegionSidebar()}
    </div>
  );
} 