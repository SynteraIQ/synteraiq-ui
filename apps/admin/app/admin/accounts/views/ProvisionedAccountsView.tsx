"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Button,
  Card,
  Badge,
} from '@synteraiq/design-system';
import { Building2, Plus, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

interface ProvisionedAccount {
  id: string;
  slug: string;
  name: string;
  type: string;
  creation_mode: string;
  status: string;
  created_at: string;
}

export function ProvisionedAccountsView() {
  const router = useRouter();
  
  const [accounts, setAccounts] = useState<ProvisionedAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAccounts = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/admin/accounts/provisioned`,
        {
          credentials: 'include',
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch accounts');
      }

      const result = await response.json();
      setAccounts(result.data || []);
    } catch (err: any) {
      console.error('Error fetching accounts:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Building2 className="h-8 w-8 text-primary" />
            Provisioned Accounts
          </h1>
          <p className="text-gray-600 mt-2">
            Manage enterprise accounts and their configurations
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={fetchAccounts}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button
            onClick={() => router.push('/admin/provision-account')}
          >
            <Plus className="h-4 w-4 mr-2" />
            Provision Account
          </Button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <Card className="p-4 bg-red-50 border-red-200">
          <p className="text-red-800">{error}</p>
        </Card>
      )}

      {/* Accounts List */}
      {loading ? (
        <Card className="p-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
            <span className="ml-3 text-gray-600">Loading accounts...</span>
          </div>
        </Card>
      ) : accounts.length === 0 ? (
        <Card className="p-12 text-center">
          <Building2 className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Accounts Yet</h3>
          <p className="text-gray-600 mb-4">
            Start by provisioning your first enterprise account
          </p>
          <Button onClick={() => router.push('/admin/provision-account')}>
            <Plus className="h-4 w-4 mr-2" />
            Provision Account
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4">
          {accounts.map((account) => (
            <Card key={account.id} className="p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-semibold text-gray-900">
                      {account.name}
                    </h3>
                    <Badge
                      variant={account.creation_mode === 'invitation_only' ? 'default' : 'secondary'}
                    >
                      {account.creation_mode === 'invitation_only' ? 'Invitation-Only' : 'Self-Service'}
                    </Badge>
                    <Badge
                      variant={account.status === 'active' ? 'default' : 'secondary'}
                    >
                      {account.status}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Slug:</span>
                      <span className="ml-2 font-mono font-medium">{account.slug}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Type:</span>
                      <span className="ml-2 font-medium capitalize">{account.type}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">ID:</span>
                      <span className="ml-2 font-mono text-xs">{account.id}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Created:</span>
                      <span className="ml-2">
                        {account.created_at
                          ? new Date(account.created_at).toLocaleDateString()
                          : 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(account.slug);
                      toast.success('Slug copied!');
                    }}
                  >
                    Copy Slug
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => router.push(`/${account.slug}/account/settings`)}
                  >
                    View Account
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

