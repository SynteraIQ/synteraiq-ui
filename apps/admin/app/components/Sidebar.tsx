"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@ui/button";
import { 
  Building2, 
  MapPin, 
  Bot, 
  Users, 
  Settings, 
  BarChart3,
  FileText,
  CheckCircle,
  Plus
} from "lucide-react";
import { useOrgAssistant } from "../context/OrgAssistantContext";

interface SidebarProps {
  level: 'account' | 'organization' | 'region' | 'assistant';
  orgId?: string;
  regionId?: string;
  assistantId?: string;
}

export default function Sidebar({ level, orgId, regionId, assistantId }: SidebarProps) {
  const pathname = usePathname();
  const { organizations, regions, assistants } = useOrgAssistant();

  const isActive = (path: string) => pathname === path;
  const isActiveStartsWith = (path: string) => pathname.startsWith(path);

  const renderAccountSidebar = () => (
    <div className="space-y-2">
      <Link
        href="/dashboard"
        className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${
          isActive('/dashboard') 
            ? 'bg-[#a259ff] text-white' 
            : 'text-gray-600 hover:bg-gray-100'
        }`}
      >
        <BarChart3 className="w-4 h-4" />
        Overview
      </Link>
      <Link
        href="/dashboard/organizations"
        className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${
          isActive('/dashboard/organizations') 
            ? 'bg-[#a259ff] text-white' 
            : 'text-gray-600 hover:bg-gray-100'
        }`}
      >
        <Building2 className="w-4 h-4" />
        Organizations
      </Link>
      <Link
        href="/dashboard/settings"
        className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${
          isActive('/dashboard/settings') 
            ? 'bg-[#a259ff] text-white' 
            : 'text-gray-600 hover:bg-gray-100'
        }`}
      >
        <Settings className="w-4 h-4" />
        Settings
      </Link>
    </div>
  );

  const renderOrganizationSidebar = () => {
    const currentOrg = organizations.find(o => o.id === orgId);
    const orgRegions = regions.filter(r => r.orgId === orgId);

    return (
      <div className="space-y-2">
        <Link
          href={`/dashboard/${orgId}`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${
            isActive(`/dashboard/${orgId}`) 
              ? 'bg-[#a259ff] text-white' 
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          Dashboard
        </Link>
        <Link
          href={`/dashboard/${orgId}/users`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${
            isActive(`/dashboard/${orgId}/users`) 
              ? 'bg-[#a259ff] text-white' 
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Users className="w-4 h-4" />
          Users
        </Link>
        <Link
          href={`/dashboard/${orgId}/regions`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${
            isActive(`/dashboard/${orgId}/regions`) 
              ? 'bg-[#a259ff] text-white' 
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <MapPin className="w-4 h-4" />
          Manage Regions
        </Link>
      
        <Link
          href={`/dashboard/${orgId}/settings`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${
            isActive(`/dashboard/${orgId}/settings`) 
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

  const renderRegionSidebar = () => {
    const currentOrg = organizations.find(o => o.id === orgId);
    const currentRegion = regions.find(r => r.id === regionId && r.orgId === orgId);
    const regionAssistants = assistants.filter(a => a.regionId === regionId);

    return (
      <div className="space-y-2">
        <Link
          href={`/dashboard/${orgId}/regions/${regionId}`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${
            isActive(`/dashboard/${orgId}/regions/${regionId}`) 
              ? 'bg-[#a259ff] text-white' 
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          Dashboard
        </Link>
        <Link
          href={`/dashboard/${orgId}/regions/${regionId}/users`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${
            isActive(`/dashboard/${orgId}/regions/${regionId}/users`) 
              ? 'bg-[#a259ff] text-white' 
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Users className="w-4 h-4" />
          Users
        </Link>
        <Link
          href={`/dashboard/${orgId}/regions/${regionId}/assistants`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${
            isActive(`/dashboard/${orgId}/regions/${regionId}/assistants`) 
              ? 'bg-[#a259ff] text-white' 
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Bot className="w-4 h-4" />
          Manage Assistants
        </Link>
        <Link
          href={`/dashboard/${orgId}/regions/${regionId}/assistants/create`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${
            isActive(`/dashboard/${orgId}/regions/${regionId}/assistants/create`) 
              ? 'bg-[#a259ff] text-white' 
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Plus className="w-4 h-4" />
          Create Assistant
        </Link>
        <Link
          href={`/dashboard/${orgId}/regions/${regionId}/settings`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${
            isActive(`/dashboard/${orgId}/regions/${regionId}/settings`) 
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

  const renderAssistantSidebar = () => {
    const currentOrg = organizations.find(o => o.id === orgId);
    const currentRegion = regions.find(r => r.id === regionId && r.orgId === orgId);
    const currentAssistant = assistants.find(a => a.id === assistantId && a.regionId === regionId);

    return (
      <div className="space-y-2">
        <Link
          href={`/dashboard/${orgId}/regions/${regionId}/assistants/${assistantId}`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${
            isActive(`/dashboard/${orgId}/regions/${regionId}/assistants/${assistantId}`) 
              ? 'bg-[#a259ff] text-white' 
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          Dashboard
        </Link>
        <Link
          href={`/dashboard/${orgId}/regions/${regionId}/assistants/${assistantId}/users`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${
            isActive(`/dashboard/${orgId}/regions/${regionId}/assistants/${assistantId}/users`) 
              ? 'bg-[#a259ff] text-white' 
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Users className="w-4 h-4" />
          Users
        </Link>
        <Link
          href={`/dashboard/${orgId}/regions/${regionId}/assistants/${assistantId}/aop`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${
            isActive(`/dashboard/${orgId}/regions/${regionId}/assistants/${assistantId}/aop`) 
              ? 'bg-[#a259ff] text-white' 
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <FileText className="w-4 h-4" />
          AOP Management
        </Link>
        <Link
          href={`/dashboard/${orgId}/regions/${regionId}/assistants/${assistantId}/proposals`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${
            isActive(`/dashboard/${orgId}/regions/${regionId}/assistants/${assistantId}/proposals`) 
              ? 'bg-[#a259ff] text-white' 
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <FileText className="w-4 h-4" />
          Proposal Management
        </Link>
        <Link
          href={`/dashboard/${orgId}/regions/${regionId}/assistants/${assistantId}/projects`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${
            isActive(`/dashboard/${orgId}/regions/${regionId}/assistants/${assistantId}/projects`) 
              ? 'bg-[#a259ff] text-white' 
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <CheckCircle className="w-4 h-4" />
          Approved Projects
        </Link>
        <Link
          href={`/dashboard/${orgId}/regions/${regionId}/assistants/${assistantId}/settings`}
          className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg transition-colors ${
            isActive(`/dashboard/${orgId}/regions/${regionId}/assistants/${assistantId}/settings`) 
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

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
      {/* Sidebar Header */}
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">
          {level === 'account' && 'Account'}
          {level === 'organization' && 'Organization'}
          {level === 'region' && 'Region'}
          {level === 'assistant' && 'Assistant'}
        </h2>
      </div>

      {/* Sidebar Content */}
      <div className="flex-1 p-4 overflow-y-auto">
        {level === 'account' && renderAccountSidebar()}
        {level === 'organization' && renderOrganizationSidebar()}
        {level === 'region' && renderRegionSidebar()}
        {level === 'assistant' && renderAssistantSidebar()}
      </div>
    </div>
  );
} 