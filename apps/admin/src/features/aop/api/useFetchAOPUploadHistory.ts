import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { AopUploadHistory } from '@/src/features/aop/model/types';
import { getMockAopUploadHistory } from '@/src/features/aop/model/mocks';

// Set to true to use mock data instead of API
const USE_MOCK_DATA = false;

export const useFetchAOPUploadHistory = () => {
  return useQuery<AopUploadHistory[]>({
    queryKey: ['aop-upload-history'],
    queryFn: async () => {
      // Use mock data if enabled (for development/testing)
      if (USE_MOCK_DATA) {
        return getMockAopUploadHistory();
      }

      try {
        const response = await fetchClient('/finance/capex/aop/upload-history');

        if (!response.ok) {
          // Fallback to mock data if API fails in development
          if (process.env.NODE_ENV === 'development') {
            console.warn('API failed, using mock data for upload history');
            return getMockAopUploadHistory();
          }
          throw new Error('Failed to fetch AOP upload history');
        }

        const data = await response.json();

        // Handle the response structure from the API
        if (data.success && data.history) {
          return data.history;
        }

        // Fallback for direct array response
        if (Array.isArray(data)) {
          return data;
        }

        return [];
      } catch (error) {
        // In development, use mock data as fallback
        if (process.env.NODE_ENV === 'development') {
          console.warn('Using mock data due to error:', error);
          return getMockAopUploadHistory();
        }
        throw error;
      }
    },
  });
};

