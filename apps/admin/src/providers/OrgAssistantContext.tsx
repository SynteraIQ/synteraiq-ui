'use client';
import { useAuth } from '@/src/providers/AuthContext';
import React, { createContext, useContext, useState, ReactNode } from 'react';

type Organization = {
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
type Assistant = { id: string; name: string; orgId: string; status: string; role: string; regionId: string };
type Account = { id: string; name: string };
type Region = { id: string; orgId: string; name: string };

type OrgAssistantContextType = {
  user: User;
  account: Account;
  organizations: Organization[];
  assistants: Assistant[];
  regions: Region[];
  selectedOrgId: string;
  selectedRegionId: string;
  selectedAssistantId: string;
  setOrg: (orgId: string) => void;
  setRegion: (regionId: string) => void;
  setAssistant: (assistantId: string) => void;
};

const OrgAssistantContext = createContext<OrgAssistantContextType | undefined>(undefined);

const mockAccount: Account = { id: 'acc1', name: 'GMR Group' };

// Test scenario: Single org with assistants
const mockOrganizations: Organization[] = [
  {
    id: 'org1',
    name: 'GMR Airports',
    slug: 'gmr-airports',
    description: 'Airport operations and management organization',
    email: 'info@gmrairports.com',
    phone: '+91-1234567890',
    website: 'https://www.gmrairports.com',
    address: 'GMR Group Corporate Office, Rajiv Gandhi International Airport',
    city: 'Hyderabad',
    state: 'Telangana',
    postalCode: '500409',
  },
];

const mockAssistants: Assistant[] = [
  { id: 'capex1', name: 'CapEx IQ', orgId: 'org1', status: 'Active', role: 'Finance', regionId: 'region1' },
  { id: 'hr1', name: 'HR Assistant', orgId: 'org1', status: 'Active', role: 'Human Resources', regionId: 'region2' },
  { id: 'tax1', name: 'Tax Assistant', orgId: 'org1', status: 'Inactive', role: 'Taxation', regionId: 'region3' },
];

const mockRegions: Region[] = [
  { id: 'region1', orgId: 'org1', name: 'South India' },
  { id: 'region2', orgId: 'org1', name: 'North India' },
  { id: 'region3', orgId: 'org1', name: 'East India' },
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
  const [selectedOrgId, setSelectedOrgId] = useState(mockOrganizations[0].id);
  const [selectedRegionId, setSelectedRegionId] = useState(
    mockRegions.find(r => r.orgId === mockOrganizations[0].id)?.id || ''
  );
  const [selectedAssistantId, setSelectedAssistantId] = useState(
    mockAssistants.find(a => a.orgId === mockOrganizations[0].id)?.id || ''
  );

  const { user } = useAuth();

  // When org changes, reset region and assistant to first available for that org
  const setOrg = (orgId: string) => {
    setSelectedOrgId(orgId);
    const firstRegion = mockRegions.find(r => r.orgId === orgId);
    setSelectedRegionId(firstRegion?.id || '');
    const firstAssistant = mockAssistants.find(a => a.orgId === orgId && a.regionId === firstRegion?.id);
    setSelectedAssistantId(firstAssistant?.id || '');
  };

  const setRegion = (regionId: string) => {
    setSelectedRegionId(regionId);
    // Optionally, reset assistant to first for this region
    const firstAssistant = mockAssistants.find(a => a.regionId === regionId && a.orgId === selectedOrgId);
    setSelectedAssistantId(firstAssistant?.id || '');
  };

  const setAssistant = (assistantId: string) => setSelectedAssistantId(assistantId);

  return (
    <OrgAssistantContext.Provider
      value={{
        user: user?.first_name ? { name: user.first_name + ' ' + user.last_name, email: user?.email } : mockUser,
        account: mockAccount,
        organizations: mockOrganizations,
        assistants: mockAssistants,
        regions: mockRegions,
        selectedOrgId,
        selectedRegionId,
        selectedAssistantId,
        setOrg,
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