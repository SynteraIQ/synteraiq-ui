'use client';
import React, { createContext, useContext, useState, ReactNode } from 'react';

type Organization = { id: string; name: string };
type Assistant = { id: string; name: string; role: string; orgId: string; status: string };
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
const mockOrganizations: Organization[] = [
  { id: 'org1', name: 'GMR Airports' },
  { id: 'org2', name: 'GMR Infra' },
];

const mockAssistants: Assistant[] = [
  { id: 'capex', name: 'CapEx Assistant', role: 'Initiator', orgId: 'org1', status: 'Active' },
  { id: 'hr', name: 'HR Assistant', role: 'Advisor', orgId: 'org1', status: 'Active' },
  { id: 'tax', name: 'Tax Assistant', role: 'Approver', orgId: 'org1', status: 'Inactive' },
  { id: 'capex2', name: 'CapEx Assistant', role: 'Initiator', orgId: 'org2', status: 'Active' },
  { id: 'tax2', name: 'Tax Assistant', role: 'Approver', orgId: 'org2', status: 'Active' },
];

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
  const [selectedAssistantId, setSelectedAssistantId] = useState(
    mockAssistants.find(a => a.orgId === mockOrganizations[0].id)?.id || ''
  );

  // When org changes, reset assistant to first available for that org
  const setOrg = (orgId: string) => {
    setSelectedOrgId(orgId);
    const firstAssistant = mockAssistants.find(a => a.orgId === orgId);
    setSelectedAssistantId(firstAssistant ? firstAssistant.id : '');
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