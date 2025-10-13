"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Button,
  Input,
  Label,
  Card,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@synteraiq/design-system';
import { Building2, Plus, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

interface ProvisionFormData {
  slug: string;
  name: string;
  display_name: string;
  admin_email: string;
  type: string;
  subscription_tier: string;
}

export function ProvisionAccountView() {
  const router = useRouter();
  
  const [formData, setFormData] = useState<ProvisionFormData>({
    slug: '',
    name: '',
    display_name: '',
    admin_email: '',
    type: 'enterprise',
    subscription_tier: 'enterprise',
  });
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [provisionedAccount, setProvisionedAccount] = useState<any>(null);

  const handleInputChange = (field: keyof ProvisionFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Auto-generate display_name from name if empty
    if (field === 'name' && !formData.display_name) {
      setFormData(prev => ({ ...prev, display_name: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/admin/accounts/provision`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to provision account');
      }

      setSuccess(true);
      setProvisionedAccount(data);
      toast.success('Account provisioned successfully!');
      
      // Reset form
      setTimeout(() => {
        setFormData({
          slug: '',
          name: '',
          display_name: '',
          admin_email: '',
          type: 'enterprise',
          subscription_tier: 'enterprise',
        });
        setSuccess(false);
        setProvisionedAccount(null);
      }, 5000);

    } catch (err: any) {
      console.error('Provisioning error:', err);
      setError(err.message || 'Failed to provision account');
      toast.error('Provisioning failed', {
        description: err.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Building2 className="h-8 w-8 text-primary" />
            Provision Enterprise Account
          </h1>
          <p className="text-gray-600 mt-2">
            Create and configure a new enterprise account (GMR, Acme, etc.)
          </p>
        </div>
      </div>

      {/* Success Message */}
      {success && provisionedAccount && (
        <Card className="p-6 bg-green-50 border-green-200">
          <div className="flex items-start gap-4">
            <CheckCircle className="h-6 w-6 text-green-600 mt-1" />
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-green-900 mb-2">
                Account Provisioned Successfully!
              </h3>
              <div className="space-y-2 text-sm text-green-800">
                <p><strong>Account ID:</strong> {provisionedAccount.account_id}</p>
                <p><strong>Slug:</strong> {provisionedAccount.slug}</p>
                <p><strong>Admin Email:</strong> {provisionedAccount.admin_email}</p>
                <p className="mt-4 p-3 bg-green-100 rounded">
                  <strong>Next Step:</strong> {provisionedAccount.message}
                </p>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Error Message */}
      {error && (
        <Card className="p-6 bg-red-50 border-red-200">
          <div className="flex items-start gap-4">
            <AlertCircle className="h-6 w-6 text-red-600 mt-1" />
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-red-900 mb-2">
                Provisioning Failed
              </h3>
              <p className="text-sm text-red-800">{error}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Provisioning Form */}
      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Account Slug */}
          <div>
            <Label htmlFor="slug" className="text-sm font-medium">
              Account Slug *
            </Label>
            <Input
              id="slug"
              value={formData.slug}
              onChange={(e) => handleInputChange('slug', e.target.value)}
              placeholder="gmr, acme, customer-name"
              className="mt-1"
              required
              pattern="[a-z0-9-]+"
              title="Lowercase letters, numbers, and hyphens only"
            />
            <p className="text-xs text-gray-500 mt-1">
              URL-friendly identifier (e.g., "gmr", "acme"). Must match config in account_defaults.py
            </p>
          </div>

          {/* Company Name */}
          <div>
            <Label htmlFor="name" className="text-sm font-medium">
              Company Name *
            </Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              placeholder="GMR Group, Acme Corporation"
              className="mt-1"
              required
            />
          </div>

          {/* Display Name */}
          <div>
            <Label htmlFor="display_name" className="text-sm font-medium">
              Display Name *
            </Label>
            <Input
              id="display_name"
              value={formData.display_name}
              onChange={(e) => handleInputChange('display_name', e.target.value)}
              placeholder="GMR Airports Infrastructure"
              className="mt-1"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Full company name to display in the platform
            </p>
          </div>

          {/* Admin Email */}
          <div>
            <Label htmlFor="admin_email" className="text-sm font-medium">
              Admin Email *
            </Label>
            <Input
              id="admin_email"
              type="email"
              value={formData.admin_email}
              onChange={(e) => handleInputChange('admin_email', e.target.value)}
              placeholder="it-admin@gmr.com"
              className="mt-1"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              First user to signup with this email will become account admin
            </p>
          </div>

          {/* Account Type */}
          <div>
            <Label htmlFor="type" className="text-sm font-medium">
              Account Type
            </Label>
            <Select
              value={formData.type}
              onValueChange={(value) => handleInputChange('type', value)}
            >
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="enterprise">Enterprise</SelectItem>
                <SelectItem value="business">Business</SelectItem>
                <SelectItem value="individual">Individual</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Subscription Tier */}
          <div>
            <Label htmlFor="subscription_tier" className="text-sm font-medium">
              Subscription Tier
            </Label>
            <Select
              value={formData.subscription_tier}
              onValueChange={(value) => handleInputChange('subscription_tier', value)}
            >
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="enterprise">Enterprise</SelectItem>
                <SelectItem value="professional">Professional</SelectItem>
                <SelectItem value="trial">Trial</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-2">What happens after provisioning?</h4>
            <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
              <li>Account is created with configuration from <code className="bg-blue-100 px-1 rounded">account_defaults.py</code></li>
              <li>Branding, SSO, and terminology are auto-applied</li>
              <li>First user to signup or login via SSO becomes account admin</li>
              <li>Admin can then configure further and invite other users</li>
            </ol>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push('/admin/accounts')}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                  Provisioning...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Provision Account
                </>
              )}
            </Button>
          </div>
        </form>
      </Card>

      {/* Known Accounts Reference */}
      <Card className="p-6 bg-gray-50">
        <h3 className="font-semibold text-gray-900 mb-3">Known Enterprise Accounts</h3>
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between p-2 bg-white rounded border">
            <div>
              <span className="font-medium">BeezOps</span>
              <span className="text-gray-500 ml-2">• Self-Service</span>
            </div>
            <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
              Self-Service
            </span>
          </div>
          <div className="flex items-center justify-between p-2 bg-white rounded border">
            <div>
              <span className="font-medium">GMR / GMRGroup</span>
              <span className="text-gray-500 ml-2">• Invitation-Only</span>
            </div>
            <span className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded">
              Invitation-Only
            </span>
          </div>
          <p className="text-xs text-gray-600 mt-3">
            Configured in: <code className="bg-gray-200 px-1 rounded">core_platform/configuration/account_defaults.py</code>
          </p>
        </div>
      </Card>
    </div>
  );
}

