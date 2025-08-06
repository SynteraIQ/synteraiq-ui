import { useQuery } from '@tanstack/react-query';
import { env } from '@/config/env';
import { getToken } from '../../lib/api';
import { Approval } from '../../app/approvals/types';

const useGetMock = () => {
  const mockData: Approval[] = [
    {
      id: 'REQ-001',
      proposal_name: 'Purchase Order',
      requester_name: 'John Doe',
      requester_email: 'john.doe@example.com',
      amount: 5000,
      status: 'pending',
      created_at: '2024-01-15T10:00:00Z',
      updated_at: '2024-01-15T10:00:00Z',
      description: 'Office supplies for Q1',
      department: 'Operations',
      priority: 'high',
      due_date: '2024-01-20T00:00:00Z',
      current_step: 1,
      total_steps: 3
    },
    {
      id: 'REQ-002',
      proposal_name: 'Travel Request',
      requester_name: 'Jane Smith',
      requester_email: 'jane.smith@example.com',
      amount: 2500,
      status: 'pending',
      created_at: '2024-01-14T09:30:00Z',
      updated_at: '2024-01-14T14:30:00Z',
      description: 'Business trip to San Francisco',
      department: 'Sales',
      priority: 'medium',
      due_date: '2024-01-25T00:00:00Z',
      current_step: 3,
      total_steps: 3
    },
    {
      id: 'REQ-003',
      proposal_name: 'Software License',
      requester_name: 'Bob Johnson',
      requester_email: 'bob.johnson@example.com',
      amount: 10000,
      status: 'rejected',
      created_at: '2024-01-13T08:00:00Z',
      updated_at: '2024-01-13T16:00:00Z',
      description: 'Annual software licenses renewal',
      department: 'IT',
      priority: 'low',
      due_date: '2024-02-01T00:00:00Z',
      current_step: 2,
      total_steps: 3
    }
  ];

  return mockData
};

export const useFetchApprovals = () => {
  return useQuery<Approval[]>({
    queryKey: ['approvals'],
    queryFn: async () => {

      // mock data for development
      return useGetMock();

      const token = await getToken();
      
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch(`${env.API_URL}/approvals/requests`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      

      if (!response.ok) {
        throw new Error('Failed to fetch approvals');

      }

      const data = await response.json();
      return data || [];
    },
  });
};