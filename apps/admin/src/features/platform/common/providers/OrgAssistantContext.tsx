'use client';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import React, { createContext, useContext, useState, ReactNode } from 'react';

type Workspace = {
  id: string;
  name: string;
  slug: string;
  description?: string;
  email?: string;
  phone?: string;
  website?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
};
type Assistant = { id: string; name: string; workspaceId: string; status: string; role: string; regionId: string };
type Account = { id: string; name: string };
type Region = { id: string; workspaceId: string; name: string };

type OrgAssistantContextType = {
  user: User;
  account: Account;
  workspaces: Workspace[];
  assistants: Assistant[];
  regions: Region[];
  selectedWorkspaceId: string;
  selectedRegionId: string;
  selectedAssistantId: string;
  setWorkspace: (workspaceId: string) => void;
  setRegion: (regionId: string) => void;
  setAssistant: (assistantId: string) => void;
};

const OrgAssistantContext = createContext<OrgAssistantContextType | undefined>(undefined);

const mockAccount: Account = { id: 'acc1', name: 'GMR Group' };

// Test scenario: Single workspace with assistants
const mockWorkspaces: Workspace[] = [
  {
    id: 'ws1',
    name: 'Delhi Airport',
    slug: 'delhi-airport',
    description: 'Delhi Airport operations and management workspace',
    email: 'info@delhiairport.com',
    phone: '+91-1234567890',
    website: 'https://www.delhiairport.com',
    address: 'Delhi Airport, Terminal 3',
    city: 'New Delhi',
    state: 'Delhi',
    postalCode: '110037',
  },
];

const mockAssistants: Assistant[] = [
  { id: 'capex1', name: 'CapEx IQ', workspaceId: 'ws1', status: 'Active', role: 'Finance', regionId: 'region1' },
  { id: 'hr1', name: 'HR Assistant', workspaceId: 'ws1', status: 'Active', role: 'Human Resources', regionId: 'region2' },
  { id: 'tax1', name: 'Tax Assistant', workspaceId: 'ws1', status: 'Inactive', role: 'Taxation', regionId: 'region3' },
];

const mockRegions: Region[] = [
  { id: 'region1', workspaceId: 'ws1', name: 'South India' },
  { id: 'region2', workspaceId: 'ws1', name: 'North India' },
  { id: 'region3', workspaceId: 'ws1', name: 'East India' },
];

type User = {
  name: string;
  email: string;
};

const mockUser: User = {
  name: 'Manisha Vanka',
  email: 'manisha.vanka@gmrgroup.in',
};

export function OrgAssistantProvider({ children }: { children: ReactNode }) {
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState(mockWorkspaces[0].id);
  const [selectedRegionId, setSelectedRegionId] = useState(
    mockRegions.find(r => r.workspaceId === mockWorkspaces[0].id)?.id || ''
  );
  const [selectedAssistantId, setSelectedAssistantId] = useState(
    mockAssistants.find(a => a.workspaceId === mockWorkspaces[0].id)?.id || ''
  );

  const { user } = useAuth();

  // When workspace changes, reset region and assistant to first available for that workspace
  const setWorkspace = (workspaceId: string) => {
    setSelectedWorkspaceId(workspaceId);
    const firstRegion = mockRegions.find(r => r.workspaceId === workspaceId);
    setSelectedRegionId(firstRegion?.id || '');
    const firstAssistant = mockAssistants.find(a => a.workspaceId === workspaceId && a.regionId === firstRegion?.id);
    setSelectedAssistantId(firstAssistant?.id || '');
  };

  const setRegion = (regionId: string) => {
    setSelectedRegionId(regionId);
    // Optionally, reset assistant to first for this region
    const firstAssistant = mockAssistants.find(a => a.regionId === regionId && a.workspaceId === selectedWorkspaceId);
    setSelectedAssistantId(firstAssistant?.id || '');
  };

  const setAssistant = (assistantId: string) => setSelectedAssistantId(assistantId);

  return (
    <OrgAssistantContext.Provider
      value={{
        user: user?.first_name ? { name: user.first_name + ' ' + user.last_name, email: user?.email } : mockUser,
        account: mockAccount,
        workspaces: mockWorkspaces,
        assistants: mockAssistants,
        regions: mockRegions,
        selectedWorkspaceId,
        selectedRegionId,
        selectedAssistantId,
        setWorkspace,
        setRegion,
        setAssistant,
      }}
    >
      {children}
    </OrgAssistantContext.Provider>
  );
}

export function useOrgAssistant() {
  const ctx = useContext(OrgAssistantContext);
  if (!ctx) throw new Error('useOrgAssistant must be used within OrgAssistantProvider');
  return ctx;
} 