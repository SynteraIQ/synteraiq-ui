'use client';
import React, { createContext, useContext, useState, ReactNode } from 'react';

type Organization = { id: string; name: string; slug: string };
type Assistant = { id: string; name: string; orgId: string; status: string };
type Account = { id: string; name: string };

type OrgAssistantContextType = {
  user: User;
  account: Account;
  organizations: Organization[];
  assistants: Assistant[];
  selectedOrgId: string;
  selectedAssistantId: string;
  setOrg: (orgId: string) => void;
  setAssistant: (assistantId: string) => void;
};

const OrgAssistantContext = createContext<OrgAssistantContextType | undefined>(undefined);

const mockAccount: Account = { id: 'acc1', name: 'GMR Group' };

// Test scenario: Single org with assistants
const mockOrganizations: Organization[] = [
  { id: 'org1', name: 'GMR Airports', slug: 'gmr-airports' },
];

const mockAssistants: Assistant[] = [
  { id: 'capex1', name: 'CapEx Assistant', orgId: 'org1', status: 'Active' },
  { id: 'hr1', name: 'HR Assistant', orgId: 'org1', status: 'Active' },
  { id: 'tax1', name: 'Tax Assistant', orgId: 'org1', status: 'Inactive' },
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
  const [selectedAssistantId, setSelectedAssistantId] = useState(
    mockAssistants.find(a => a.orgId === mockOrganizations[0].id)?.id || ''
  );

  // When org changes, reset assistant to first available for that org
  const setOrg = (orgId: string) => {
    setSelectedOrgId(orgId);
    const firstAssistant = mockAssistants.find(a => a.orgId === orgId);
    setSelectedAssistantId(firstAssistant?.id || '');
  };

  const setAssistant = (assistantId: string) => setSelectedAssistantId(assistantId);

  return (
    <OrgAssistantContext.Provider
      value={{
        user: mockUser,
        account: mockAccount,
        organizations: mockOrganizations,
        assistants: mockAssistants,
        selectedOrgId,
        selectedAssistantId,
        setOrg,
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