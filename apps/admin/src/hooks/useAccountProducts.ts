/**
 * Hook to fetch and manage account product entitlements
 */

import { useEffect, useState } from 'react';
import { useAuth } from '@/src/providers/AuthContext';

export interface Product {
  module_id: string;
  name: string;
  description?: string;
  icon: string;
  category: string;
  type: 'product' | 'custom';
  route_path: string;
  sort_order: number;
}

export interface AccountEntitlement {
  id: string;
  module_id: string;
  module_name: string;
  module_description?: string;
  module_icon: string;
  module_category: string;
  module_route_path: string;
  license_count?: number;
  status: string;
  created_at?: string;
}

interface UseAccountProductsReturn {
  allProducts: Product[];
  entitledModules: AccountEntitlement[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  addProduct: (moduleId: string, licenseCount?: number) => Promise<void>;
  removeProduct: (moduleId: string) => Promise<void>;
}

export function useAccountProducts(accountId?: string): UseAccountProductsReturn {
  const { getAccessToken } = useAuth();
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [entitledModules, setEntitledModules] = useState<AccountEntitlement[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = async () => {
    const token = getAccessToken();
    if (!accountId || !token) {
      setAllProducts([]);
      setEntitledModules([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/core/accounts/${accountId}/products`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch account products');
      }

      const data = await response.json();
      setAllProducts(data.data?.all_products || []);
      setEntitledModules(data.data?.entitled_modules || []);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      console.error('Error fetching account products:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const addProduct = async (moduleId: string, licenseCount?: number) => {
    const token = getAccessToken();
    if (!accountId || !token) {
      throw new Error('Account ID and token required');
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/core/accounts/${accountId}/products/${moduleId}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ license_count: licenseCount }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to add product');
      }

      // Refetch to get updated list
      await fetchProducts();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      throw err;
    }
  };

  const removeProduct = async (moduleId: string) => {
    const token = getAccessToken();
    if (!accountId || !token) {
      throw new Error('Account ID and token required');
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/core/accounts/${accountId}/products/${moduleId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to remove product');
      }

      // Refetch to get updated list
      await fetchProducts();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      throw err;
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [accountId]);

  return {
    allProducts,
    entitledModules,
    isLoading,
    error,
    refetch: fetchProducts,
    addProduct,
    removeProduct,
  };
}

