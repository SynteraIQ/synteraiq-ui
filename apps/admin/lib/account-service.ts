import { env } from '../config/env';

export interface PlanInfo {
  tier: string;
  plan_name: string;
  plan_price: number;
  plan_currency: string;
  plan_renewal_period: string;
  plan_features: string[];
  plan_limits: Record<string, any>;
  plan_status: string;
  plan_started_at?: string;
  plan_expires_at?: string;
  plan_trial_ends_at?: string;
  plan_last_payment_at?: string;
  plan_next_payment_at?: string;
  plan_payment_method?: string;
  plan_invoice_id?: string;
  plan_notes?: string;
  tier_details: {
    name: string;
    price: number;
    currency: string;
    renewal_period: string;
    features: string[];
    limits: Record<string, any>;
  };
}

export interface AccountUsage {
  regions: number;
  assistants: number;
  workspaces: number;
  users: number;
  storage_gb: number;
  uploads_this_month: number;
}

export interface AvailablePlan {
  name: string;
  price: number;
  currency: string;
  renewal_period: string;
  features: string[];
  limits: Record<string, any>;
}

export interface AvailablePlans {
  free: AvailablePlan;
  professional: AvailablePlan;
  enterprise: AvailablePlan;
}

export class AccountService {
  private static instance: AccountService;
  private baseUrl = env.API_URL;

  private constructor() {}

  static getInstance(): AccountService {
    if (!AccountService.instance) {
      AccountService.instance = new AccountService();
    }
    return AccountService.instance;
  }

  private async getAuthToken(): Promise<string> {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('auth_token') || '';
    }
    return '';
  }

  private async makeRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = await this.getAuthToken();
    
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `HTTP ${response.status}: ${response.statusText}`);
    }

    return response.json();
  }

  async getAccountPlan(accountId: string): Promise<PlanInfo> {
    return this.makeRequest<PlanInfo>(`/accounts/${accountId}/plan`);
  }

  async getAccountUsage(accountId: string): Promise<AccountUsage> {
    return this.makeRequest<AccountUsage>(`/accounts/${accountId}/usage`);
  }

  async getAvailablePlans(): Promise<AvailablePlans> {
    return this.makeRequest<AvailablePlans>('/accounts/plans');
  }

  async upgradeAccountPlan(accountId: string, newTier: string): Promise<{ success: boolean; account: string; tier: string; plan_name: string }> {
    return this.makeRequest(`/accounts/${accountId}/upgrade`, {
      method: 'POST',
      body: JSON.stringify({ tier: newTier }),
    });
  }

  // Mock data for development/testing
  getMockPlanInfo(): PlanInfo {
    return {
      tier: 'free',
      plan_name: 'Free Plan',
      plan_price: 0,
      plan_currency: 'USD',
      plan_renewal_period: 'monthly',
      plan_features: ['basic_uploads', 'basic_ai_processing'],
      plan_limits: {
        regions: 1,
        assistants: 1,
        workspaces: 1,
        users: 1,
        storage_gb: 1,
        uploads_per_month: 10
      },
      plan_status: 'active',
      tier_details: {
        name: 'Free',
        price: 0,
        currency: 'USD',
        renewal_period: 'monthly',
        features: ['basic_uploads', 'basic_ai_processing'],
        limits: {
          regions: 1,
          assistants: 1,
          workspaces: 1,
          users: 1,
          storage_gb: 1,
          uploads_per_month: 10
        }
      }
    };
  }

  getMockUsage(): AccountUsage {
    return {
      regions: 1,
      assistants: 1,
      workspaces: 1,
      users: 1,
      storage_gb: 0.8,
      uploads_this_month: 9
    };
  }

  getMockAvailablePlans(): AvailablePlans {
    return {
      free: {
        name: 'Free Trial',
        price: 0,
        currency: 'USD',
        renewal_period: 'monthly',
        features: [
          '14-day free trial',
          'Basic CapEx management features',
          'Upload and process AOP files',
          'Basic AI assistant (limited queries)',
          'Create up to 2 CapEx proposals',
          'Basic reporting and analytics',
          'Email support',
          '1GB storage included'
        ],
        limits: {
          regions: 1,
          assistants: 1,
          workspaces: 1,
          users: 1,
          storage_gb: 1,
          uploads_per_month: 5
        }
      },
      professional: {
        name: 'Professional Platform',
        price: 199,
        currency: 'USD',
        renewal_period: 'monthly',
        features: [
          'Everything in Free Trial',
          'Unlimited AI assistant queries',
          'Unlimited CapEx proposals',
          'Multi-region support (up to 5 regions)',
          'Team collaboration features',
          'Advanced analytics and reporting',
          'Priority support',
          'Custom workflow automation',
          'API access',
          '10GB storage included'
        ],
        limits: {
          regions: 5,
          assistants: 10,
          workspaces: 10,
          users: 10,
          storage_gb: 10,
          uploads_per_month: 100
        }
      },
      enterprise: {
        name: 'Enterprise Platform',
        price: 999,
        currency: 'USD',
        renewal_period: 'monthly',
        features: [
          'Everything in Professional',
          'Unlimited regions and assistants',
          'Unlimited users and workspaces',
          'Custom AI model training',
          'Advanced security and compliance',
          'Dedicated account manager',
          '24/7 priority support',
          'Custom integrations and APIs',
          '100GB storage included',
          'SLA guarantees'
        ],
        limits: {
          regions: null,
          assistants: null,
          workspaces: null,
          users: null,
          storage_gb: 100,
          uploads_per_month: null
        }
      }
    };
  }

  // New pricing models
  getPricingModels() {
    return {
      platform: {
        name: 'Platform Pricing',
        description: 'Monthly/annual subscription for cloud-based platform',
        platformCost: {
          name: 'Platform Access',
          price: 99,
          period: 'per month',
          description: 'Base platform subscription'
        },
        plans: {
          free: { 
            name: 'Free Trial', 
            price: 0, 
            period: '14 days',
            description: 'Limited trial with basic features'
          },
          professional: { 
            name: 'Professional', 
            price: 199, 
            period: 'month',
            description: 'Full platform access with 5 assistants included'
          },
          enterprise: { 
            name: 'Enterprise', 
            price: 999, 
            period: 'month',
            description: 'Unlimited platform access with 20 assistants included'
          }
        },
        additionalAssistants: {
          basic: { price: 49, period: 'per assistant/month' },
          advanced: { price: 99, period: 'per assistant/month' },
          custom: { price: 199, period: 'per assistant/month' }
        },
        addonServices: {
          premiumSupport: { 
            name: 'Premium Support', 
            price: 49, 
            period: 'per month',
            description: 'Priority support with dedicated team'
          },
          aiVision: { 
            name: 'AI Vision', 
            price: 29, 
            period: 'per month',
            description: 'Advanced AI capabilities and vision processing'
          },
          consulting: { 
            name: 'Consulting Services', 
            price: 99, 
            period: 'per month',
            description: 'Expert CapEx consulting and guidance'
          }
        }
      },
      onpremise: {
        name: 'On-Premise Pricing',
        description: 'One-time license + annual support for self-hosted deployment',
        platformCost: {
          name: 'Platform License',
          price: 5000,
          period: 'one-time',
          description: 'Base platform license'
        },
        plans: {
          starter: { 
            name: 'Starter', 
            price: 5000, 
            period: 'one-time',
            description: 'Basic on-premise deployment with 5 assistants'
          },
          professional: { 
            name: 'Professional', 
            price: 15000, 
            period: 'one-time',
            description: 'Advanced deployment with 15 assistants'
          },
          enterprise: { 
            name: 'Enterprise', 
            price: 50000, 
            period: 'one-time',
            description: 'Full enterprise deployment with unlimited assistants'
          }
        },
        support: { 
          name: 'Annual Support', 
          price: 2000, 
          period: 'year',
          description: 'Required annual support and updates'
        },
        additionalAssistants: {
          basic: { price: 1000, period: 'per assistant/one-time' },
          advanced: { price: 2500, period: 'per assistant/one-time' },
          custom: { price: 5000, period: 'per assistant/one-time' }
        },
        addonServices: {
          premiumSupport: { 
            name: 'Premium Support', 
            price: 500, 
            period: 'per year',
            description: 'Priority support with dedicated team'
          },
          aiVision: { 
            name: 'AI Vision', 
            price: 300, 
            period: 'per year',
            description: 'Advanced AI capabilities and vision processing'
          },
          consulting: { 
            name: 'Consulting Services', 
            price: 1200, 
            period: 'per year',
            description: 'Expert CapEx consulting and guidance'
          }
        }
      },
      perUsage: {
        name: 'Pay-Per-Usage',
        description: 'Platform subscription + pay only for what you use',
        platformCost: {
          name: 'Platform Access',
          price: 99,
          period: 'per month',
          description: 'Required platform subscription'
        },
        plans: {
          aiQueries: { 
            name: 'AI Queries', 
            price: 0.01, 
            period: 'per query',
            description: 'Pay per AI query processed'
          },
          storage: { 
            name: 'Storage', 
            price: 0.10, 
            period: 'per GB/month',
            description: 'Pay per GB of data stored'
          },
          uploads: { 
            name: 'File Uploads', 
            price: 0.50, 
            period: 'per upload',
            description: 'Pay per file uploaded and processed'
          },
          apiCalls: { 
            name: 'API Calls', 
            price: 0.001, 
            period: 'per call',
            description: 'Pay per API call made'
          }
        },
        estimatedMonthly: {
          low: { usage: 'Low Usage', cost: 150, description: '~5,000 queries, 10GB storage' },
          medium: { usage: 'Medium Usage', cost: 350, description: '~25,000 queries, 50GB storage' },
          high: { usage: 'High Usage', cost: 750, description: '~100,000 queries, 100GB storage' }
        },
        addonServices: {
          premiumSupport: { 
            name: 'Premium Support', 
            price: 49, 
            period: 'per month',
            description: 'Priority support with dedicated team'
          },
          aiVision: { 
            name: 'AI Vision', 
            price: 29, 
            period: 'per month',
            description: 'Advanced AI capabilities and vision processing'
          },
          consulting: { 
            name: 'Consulting Services', 
            price: 99, 
            period: 'per month',
            description: 'Expert CapEx consulting and guidance'
          }
        }
      },
      perAssistant: {
        name: 'Per-Assistant Pricing',
        description: 'Platform subscription + per AI assistant fees',
        platformCost: {
          name: 'Platform Access',
          price: 99,
          period: 'per month',
          description: 'Required platform subscription'
        },
        plans: {
          basic: { 
            name: 'Basic Assistant', 
            price: 49, 
            period: 'per assistant/month',
            description: 'Standard AI capabilities for CapEx analysis'
          },
          advanced: { 
            name: 'Advanced Assistant', 
            price: 99, 
            period: 'per assistant/month',
            description: 'Enhanced AI with custom training and analytics'
          },
          custom: { 
            name: 'Custom Assistant', 
            price: 199, 
            period: 'per assistant/month',
            description: 'Fully customized AI with dedicated support'
          }
        },
        totalCost: {
          basic: 148, // 99 + 49
          advanced: 198, // 99 + 99
          custom: 298 // 99 + 199
        },
        addonServices: {
          premiumSupport: { 
            name: 'Premium Support', 
            price: 49, 
            period: 'per month',
            description: 'Priority support with dedicated team'
          },
          aiVision: { 
            name: 'AI Vision', 
            price: 29, 
            period: 'per month',
            description: 'Advanced AI capabilities and vision processing'
          },
          consulting: { 
            name: 'Consulting Services', 
            price: 99, 
            period: 'per month',
            description: 'Expert CapEx consulting and guidance'
          }
        }
      }
    };
  }
} 