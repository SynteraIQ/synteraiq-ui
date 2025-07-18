'use client';
import React, { createContext, useContext, useState, ReactNode } from 'react';

type Organization = { id: string; name: string };
type Region = { id: string; name: string; orgId: string };
type Assistant = { id: string; name: string; role: string; regionId: string; status: string };
type Account = { id: string; name: string };

type OrgAssistantContextType = {
  user: User;
  account: Account;
  organizations: Organization[];
  regions: Region[];
  assistants: Assistant[];
  selectedOrgId: string;
  selectedRegionId: string;
  selectedAssistantId: string;
  setOrg: (orgId: string) => void;
  setRegion: (regionId: string) => void;
  setAssistant: (assistantId: string) => void;
};

const OrgAssistantContext = createContext<OrgAssistantContextType | undefined>(undefined);

const mockAccount: Account = { id: 'acc1', name: 'GMR Group' };

// Test scenario: Single org, single region, single assistant
const mockOrganizations: Organization[] = [
  { id: 'org1', name: 'GMR Airports' },
];

const mockRegions: Region[] = [
  { id: 'region1', name: 'North Region', orgId: 'org1' },
];

const mockAssistants: Assistant[] = [
  { id: 'capex1', name: 'CapEx Assistant', role: 'Initiator', regionId: 'region1', status: 'Active' },
];

// Alternative scenario with multiple orgs (uncomment to test normal flow)
// const mockOrganizations: Organization[] = [
//   { id: 'org1', name: 'GMR Airports' },
//   { id: 'org2', name: 'GMR Infra' },
// ];

// const mockRegions: Region[] = [
//   { id: 'region1', name: 'North Region', orgId: 'org1' },
//   { id: 'region2', name: 'South Region', orgId: 'org1' },
//   { id: 'region3', name: 'East Region', orgId: 'org1' },
//   { id: 'region4', name: 'West Region', orgId: 'org1' },
//   { id: 'region5', name: 'Central Region', orgId: 'org2' },
//   { id: 'region6', name: 'Coastal Region', orgId: 'org2' },
// ];

// const mockAssistants: Assistant[] = [
//   { id: 'capex1', name: 'CapEx Assistant', role: 'Initiator', regionId: 'region1', status: 'Active' },
//   { id: 'hr1', name: 'HR Assistant', role: 'Advisor', regionId: 'region1', status: 'Active' },
//   { id: 'tax1', name: 'Tax Assistant', role: 'Approver', regionId: 'region1', status: 'Inactive' },
//   { id: 'capex2', name: 'CapEx Assistant', role: 'Initiator', regionId: 'region2', status: 'Active' },
//   { id: 'hr2', name: 'HR Assistant', role: 'Advisor', regionId: 'region2', status: 'Active' },
//   { id: 'capex3', name: 'CapEx Assistant', role: 'Initiator', regionId: 'region5', status: 'Active' },
//   { id: 'tax2', name: 'Tax Assistant', role: 'Approver', regionId: 'region5', status: 'Active' },
//   // Single assistant regions for testing
//   { id: 'single1', name: 'Single Assistant', role: 'Manager', regionId: 'region3', status: 'Active' },
//   { id: 'single2', name: 'Lone Assistant', role: 'Coordinator', regionId: 'region4', status: 'Active' },
//   { id: 'single3', name: 'Solo Assistant', role: 'Supervisor', regionId: 'region6', status: 'Active' },
// ];

type User = {
  name: string;
  email: string;
  // You can add more fields as needed, e.g. avatar, role, etc.
};

const mockUser: User = {
  name: 'Manisha Vanka',
  email: 'manisha.vanka@gmrgroup.in',
  // avatar: '/path/to/avatar.png', // optional
  // role: 'Admin', // optional
};

export function OrgAssistantProvider({ children }: { children: ReactNode }) {
  const [selectedOrgId, setSelectedOrgId] = useState(mockOrganizations[0].id);
  const [selectedRegionId, setSelectedRegionId] = useState(
    mockRegions.find(r => r.orgId === mockOrganizations[0].id)?.id || ''
  );
  const [selectedAssistantId, setSelectedAssistantId] = useState(
    mockAssistants.find(a => a.regionId === mockRegions.find(r => r.orgId === mockOrganizations[0].id)?.id)?.id || ''
  );

  // When org changes, reset region to first available for that org
  const setOrg = (orgId: string) => {
    setSelectedOrgId(orgId);
    const firstRegion = mockRegions.find(r => r.orgId === orgId);
    setSelectedRegionId(firstRegion ? firstRegion.id : '');
    // Reset assistant to first available for the new region
    const firstAssistant = mockAssistants.find(a => a.regionId === firstRegion?.id);
    setSelectedAssistantId(firstAssistant ? firstAssistant.id : '');
  };

  // When region changes, reset assistant to first available for that region
  const setRegion = (regionId: string) => {
    setSelectedRegionId(regionId);
    const firstAssistant = mockAssistants.find(a => a.regionId === regionId);
    setSelectedAssistantId(firstAssistant ? firstAssistant.id : '');
  };

  const setAssistant = (assistantId: string) => setSelectedAssistantId(assistantId);

  return (
    <OrgAssistantContext.Provider
      value={{
        user: mockUser,
        account: mockAccount,
        organizations: mockOrganizations,
        regions: mockRegions,
        assistants: mockAssistants,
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