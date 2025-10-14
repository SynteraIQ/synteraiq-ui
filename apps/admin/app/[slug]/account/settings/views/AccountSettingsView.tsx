'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/src/providers/AuthContext';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import {
  Button,
  Card,
  Input,
  Label,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@synteraiq/design-system';
import { 
  Palette, 
  Globe, 
  Key, 
  Package, 
  Save, 
  RefreshCw,
  Building2,
  Shield
} from 'lucide-react';
import { toast } from 'sonner';
import { authStorage } from '@/src/features/auth/utils/auth-storage';

interface AccountConfig {
  branding: {
    company_name?: string;
    logo_url?: string;
    primary_color?: string;
    secondary_color?: string;
    favicon_url?: string;
    show_powered_by?: boolean;
  };
  ui_labels: {
    workspace?: string;
    workspaces?: string;
    workspace_lowercase?: string;
    workspaces_lowercase?: string;
  };
  sso?: {
    enabled: boolean;
    provider?: string;
    tenant_id?: string;
    auto_provision?: boolean;
  };
  login?: {
    welcome_message?: string;
    show_standard_login?: boolean;
    show_sso_login?: boolean;
    sso_provider_name?: string;
  };
}

export function AccountSettingsView() {
  const router = useRouter();
  const { slug } = useRequiredSlug();
  const { user } = useAuth();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('branding');
  const [config, setConfig] = useState<AccountConfig>({
    branding: {},
    ui_labels: {},
    sso: { enabled: false },
    login: {},
  });

  // Check if user has permission to manage settings
  const canManageSettings = user?.permissions?.includes('account.update') || 
                           user?.permissions?.includes('account.settings.update');

  useEffect(() => {
    if (!canManageSettings) {
      toast.error('Access denied', {
        description: 'You need account admin permissions to access settings'
      });
      router.push(`/${slug}/account`);
      return;
    }

    fetchConfig();
  }, [slug, canManageSettings]);

  const fetchConfig = async () => {
    if (!user?.account_id) return;
    
    setLoading(true);
    try {
      const accessToken = authStorage.getAccessToken();
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/core/account-config/${user.account_id}/config`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch configuration');
      }

      const data = await response.json();
      setConfig({
        branding: data.branding || {},
        ui_labels: data.ui_labels || {},
        sso: data.sso || { enabled: false },
        login: data.login || {},
      });
    } catch (error: any) {
      console.error('Error fetching config:', error);
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!user?.account_id) return;
    
    setSaving(true);
    try {
      const accessToken = authStorage.getAccessToken();
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/core/account-config/${user.account_id}/config`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(config),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to save configuration');
      }

      toast.success('Settings saved successfully!', {
        description: 'Changes will apply after logout/login'
      });
    } catch (error: any) {
      console.error('Error saving config:', error);
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading settings...</p>
        </div>
      </div>
    );
  }

  if (!canManageSettings) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Account Settings</h1>
            <p className="text-muted-foreground">
              Configure branding, SSO, terminology, and account preferences
            </p>
          </div>
          <Button
            onClick={handleSave}
            disabled={saving}
            className="min-w-[120px]"
          >
            {saving ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Settings Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="branding">
            <Palette className="h-4 w-4 mr-2" />
            Branding
          </TabsTrigger>
          <TabsTrigger value="terminology">
            <Building2 className="h-4 w-4 mr-2" />
            Terminology
          </TabsTrigger>
          <TabsTrigger value="sso">
            <Shield className="h-4 w-4 mr-2" />
            SSO
          </TabsTrigger>
          <TabsTrigger value="login">
            <Key className="h-4 w-4 mr-2" />
            Login
          </TabsTrigger>
        </TabsList>

        {/* Branding Tab */}
        <TabsContent value="branding" className="space-y-6">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Visual Branding</h2>
            <p className="text-sm text-muted-foreground mb-6">
              Customize your account's appearance and branding
            </p>

            <div className="space-y-4">
              <div>
                <Label htmlFor="company-name">Company Name</Label>
                <Input
                  id="company-name"
                  value={config.branding.company_name || ''}
                  onChange={(e) => setConfig({
                    ...config,
                    branding: { ...config.branding, company_name: e.target.value }
                  })}
                  placeholder="Your Company Name"
                />
              </div>

              <div>
                <Label htmlFor="logo-url">Logo URL</Label>
                <Input
                  id="logo-url"
                  value={config.branding.logo_url || ''}
                  onChange={(e) => setConfig({
                    ...config,
                    branding: { ...config.branding, logo_url: e.target.value }
                  })}
                  placeholder="https://example.com/logo.png"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="primary-color">Primary Color</Label>
                  <div className="flex gap-2">
                    <Input
                      id="primary-color"
                      type="color"
                      value={config.branding.primary_color || '#7c3aed'}
                      onChange={(e) => setConfig({
                        ...config,
                        branding: { ...config.branding, primary_color: e.target.value }
                      })}
                      className="w-20 h-10"
                    />
                    <Input
                      value={config.branding.primary_color || '#7c3aed'}
                      onChange={(e) => setConfig({
                        ...config,
                        branding: { ...config.branding, primary_color: e.target.value }
                      })}
                      placeholder="#7c3aed"
                      className="flex-1"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="secondary-color">Secondary Color</Label>
                  <div className="flex gap-2">
                    <Input
                      id="secondary-color"
                      type="color"
                      value={config.branding.secondary_color || '#3b82f6'}
                      onChange={(e) => setConfig({
                        ...config,
                        branding: { ...config.branding, secondary_color: e.target.value }
                      })}
                      className="w-20 h-10"
                    />
                    <Input
                      value={config.branding.secondary_color || '#3b82f6'}
                      onChange={(e) => setConfig({
                        ...config,
                        branding: { ...config.branding, secondary_color: e.target.value }
                      })}
                      placeholder="#3b82f6"
                      className="flex-1"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="show-powered-by"
                  checked={config.branding.show_powered_by !== false}
                  onChange={(e) => setConfig({
                    ...config,
                    branding: { ...config.branding, show_powered_by: e.target.checked }
                  })}
                  className="h-4 w-4 rounded"
                />
                <Label htmlFor="show-powered-by" className="cursor-pointer">
                  Show "Powered by SynteraIQ" on login page
                </Label>
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* Terminology Tab */}
        <TabsContent value="terminology" className="space-y-6">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">UI Terminology</h2>
            <p className="text-sm text-muted-foreground mb-6">
              Customize terminology to match your organization (e.g., "Airport" instead of "Business Unit")
            </p>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="workspace-singular">Singular Term</Label>
                  <Input
                    id="workspace-singular"
                    value={config.ui_labels.workspace || 'Business Unit'}
                    onChange={(e) => setConfig({
                      ...config,
                      ui_labels: { ...config.ui_labels, workspace: e.target.value }
                    })}
                    placeholder="Business Unit"
                  />
                  <p className="text-xs text-muted-foreground mt-1">e.g., "Airport", "Branch", "Location"</p>
                </div>

                <div>
                  <Label htmlFor="workspace-plural">Plural Term</Label>
                  <Input
                    id="workspace-plural"
                    value={config.ui_labels.workspaces || 'Business Units'}
                    onChange={(e) => setConfig({
                      ...config,
                      ui_labels: { ...config.ui_labels, workspaces: e.target.value }
                    })}
                    placeholder="Business Units"
                  />
                  <p className="text-xs text-muted-foreground mt-1">e.g., "Airports", "Branches", "Locations"</p>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-900">
                  <strong>Preview:</strong> Your navigation will show "{config.ui_labels.workspaces || 'Business Units'}" 
                  and forms will refer to "{config.ui_labels.workspace || 'Business Unit'}"
                </p>
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* SSO Tab */}
        <TabsContent value="sso" className="space-y-6">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Single Sign-On (SSO)</h2>
            <p className="text-sm text-muted-foreground mb-6">
              Configure Microsoft Azure AD / Entra ID authentication
            </p>

            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="sso-enabled"
                  checked={config.sso?.enabled || false}
                  onChange={(e) => setConfig({
                    ...config,
                    sso: { ...(config.sso || {}), enabled: e.target.checked }
                  })}
                  className="h-4 w-4 rounded"
                />
                <Label htmlFor="sso-enabled" className="cursor-pointer font-semibold">
                  Enable SSO
                </Label>
              </div>

              {config.sso?.enabled && (
                <>
                  <div>
                    <Label htmlFor="sso-provider">Provider</Label>
                    <Input
                      id="sso-provider"
                      value={config.sso?.provider || 'azure'}
                      onChange={(e) => setConfig({
                        ...config,
                        sso: { ...config.sso, enabled: config.sso?.enabled || false, provider: e.target.value }
                      })}
                      placeholder="azure"
                      disabled
                    />
                    <p className="text-xs text-muted-foreground mt-1">Currently only Azure AD is supported</p>
                  </div>

                  <div>
                    <Label htmlFor="tenant-id">Azure Tenant ID</Label>
                    <Input
                      id="tenant-id"
                      value={config.sso?.tenant_id || ''}
                      onChange={(e) => setConfig({
                        ...config,
                        sso: { ...config.sso, enabled: config.sso?.enabled || false, tenant_id: e.target.value }
                      })}
                      placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="auto-provision"
                      checked={config.sso?.auto_provision || false}
                      onChange={(e) => setConfig({
                        ...config,
                        sso: { ...config.sso, enabled: config.sso?.enabled || false, auto_provision: e.target.checked }
                      })}
                      className="h-4 w-4 rounded"
                    />
                    <Label htmlFor="auto-provision" className="cursor-pointer">
                      Auto-provision users on first SSO login
                    </Label>
                  </div>
                </>
              )}
            </div>
          </Card>
        </TabsContent>

        {/* Login Tab */}
        <TabsContent value="login" className="space-y-6">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Login Configuration</h2>
            <p className="text-sm text-muted-foreground mb-6">
              Customize the login page experience
            </p>

            <div className="space-y-4">
              <div>
                <Label htmlFor="welcome-message">Welcome Message</Label>
                <Input
                  id="welcome-message"
                  value={config.login?.welcome_message || ''}
                  onChange={(e) => setConfig({
                    ...config,
                    login: { ...config.login, welcome_message: e.target.value }
                  })}
                  placeholder="Welcome to Your Platform"
                />
              </div>

              <div className="space-y-3">
                <Label>Login Methods</Label>
                
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="show-standard"
                    checked={config.login?.show_standard_login !== false}
                    onChange={(e) => setConfig({
                      ...config,
                      login: { ...config.login, show_standard_login: e.target.checked }
                    })}
                    className="h-4 w-4 rounded"
                  />
                  <Label htmlFor="show-standard" className="cursor-pointer">
                    Email/Password & Magic Link
                  </Label>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="show-sso"
                    checked={config.login?.show_sso_login || false}
                    onChange={(e) => setConfig({
                      ...config,
                      login: { ...config.login, show_sso_login: e.target.checked }
                    })}
                    className="h-4 w-4 rounded"
                  />
                  <Label htmlFor="show-sso" className="cursor-pointer">
                    SSO Login (Microsoft)
                  </Label>
                </div>
              </div>

              {config.login?.show_sso_login && (
                <div>
                  <Label htmlFor="sso-provider-name">SSO Provider Display Name</Label>
                  <Input
                    id="sso-provider-name"
                    value={config.login?.sso_provider_name || 'Microsoft'}
                    onChange={(e) => setConfig({
                      ...config,
                      login: { ...config.login, sso_provider_name: e.target.value }
                    })}
                    placeholder="Microsoft"
                  />
                </div>
              )}
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Save Button (bottom) */}
      <div className="mt-8 flex justify-end">
        <Button
          onClick={handleSave}
          disabled={saving}
          size="lg"
          className="min-w-[160px]"
        >
          {saving ? (
            <>
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Save All Changes
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

