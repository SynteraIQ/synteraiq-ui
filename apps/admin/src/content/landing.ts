/**
 * Landing Page Content and Data Model
 *
 * This file contains the structured content for the SynteraIQ landing page,
 * organized into layers representing different aspects of the platform.
 */

export type LandingItem = {
  name: string;
  subtitle?: string;
  description: string;
  icon?: string;
  status?: 'active' | 'beta' | 'coming-soon';
  href?: string;
};

export type LandingLayer = {
  id: string;
  title: string;
  description?: string;
  items: LandingItem[];
  priority?: 'high' | 'medium' | 'low';
};

// Banner tagline for the landing page
export const bannerTagline =
  "Every IQ is Role-based • Context-aware • Governed — secure and enterprise-ready";

// Platform value propositions
export const valueProps = [
  {
    title: "Role-based",
    description: "Tailored experiences based on user permissions",
    icon: "Shield"
  },
  {
    title: "Context-aware",
    description: "Smart features that adapt to your workspace",
    icon: "Brain"
  },
  {
    title: "Governed",
    description: "Enterprise-ready with full audit trails",
    icon: "Lock"
  }
];

// Main content layers for the landing page
export const layers: LandingLayer[] = [
  {
    id: "products",
    title: "Products (IQs)",
    description: "AI-powered intelligence modules tailored for specific business functions",
    priority: "high",
    items: [
      {
        name: "FieldIQ",
        subtitle: "AI Field Engineer",
        description: "Automates troubleshooting and guides field ops in real time.",
        icon: "Wrench",
        status: "coming-soon"
      },
      {
        name: "KnowledgeIQ",
        subtitle: "AI Governed Knowledge",
        description: "Curated by SMEs, delivered as trusted answers.",
        icon: "Book",
        status: "active",
        href: "/knowledge"
      },
      {
        name: "CapExIQ",
        subtitle: "AI CapEx Approvals",
        description: "Streamlining requests, justifications, and approvals.",
        icon: "FileCheck2",
        status: "active",
        href: "/finance/capex"
      },
      {
        name: "InsightsIQ",
        subtitle: "AI Analytics & Reporting",
        description: "Real-time dashboards and predictive analytics.",
        icon: "ChartBar",
        status: "beta"
      }
    ]
  },
  {
    id: "productivity",
    title: "Productivity",
    description: "Tools to accelerate work and automate repetitive tasks",
    priority: "high",
    items: [
      {
        name: "Chat",
        description: "Conversational AI interface for natural interactions",
        icon: "MessageSquare",
        status: "active"
      },
      {
        name: "Workflows",
        description: "Orchestrate tasks & approvals with intelligent automation",
        icon: "Workflow",
        status: "beta"
      },
      {
        name: "Templates",
        description: "Prebuilt accelerators for common business processes",
        icon: "Blocks",
        status: "coming-soon"
      },
      {
        name: "Assistant",
        description: "Personal AI assistant for daily tasks",
        icon: "Bot",
        status: "coming-soon"
      }
    ]
  },
  {
    id: "platform-essentials",
    title: "Platform Essentials",
    description: "Core capabilities for enterprise-grade deployment and management",
    priority: "medium",
    items: [
      {
        name: "Account",
        description: "Organization management and settings",
        icon: "Users",
        status: "active",
        href: "/account"
      },
      {
        name: "Workspaces",
        description: "Multi-tenant workspace management",
        icon: "LayoutGrid",
        status: "active",
        href: "/account/workspaces"
      },
      {
        name: "Governance",
        description: "RBAC, policies, and audit trails",
        icon: "ShieldCheck",
        status: "active",
        href: "/account/governance"
      },
      {
        name: "Trust",
        description: "Validation, bias detection, compliance",
        icon: "Scale",
        status: "beta"
      },
      {
        name: "Monitor",
        description: "Observability, performance, uptime tracking",
        icon: "Activity",
        status: "coming-soon"
      }
    ]
  },
  {
    id: "integrations-insights",
    title: "Integrations & Insights",
    description: "Connect with your existing tools and gain actionable insights",
    priority: "medium",
    items: [
      {
        name: "Connectors",
        description: "Data sources, APIs, enterprise systems integration",
        icon: "Plug",
        status: "beta"
      },
      {
        name: "Document Management",
        description: "SharePoint, Google Drive, Box, OneDrive",
        icon: "Folder",
        status: "active"
      },
      {
        name: "Analytics",
        description: "Business intelligence and reporting",
        icon: "TrendingUp",
        status: "beta"
      },
      {
        name: "APIs",
        description: "RESTful APIs and webhooks for custom integrations",
        icon: "Code",
        status: "active"
      }
    ]
  }
];

// Feature highlights for the landing page
export const featureHighlights = [
  {
    title: "Enterprise Security",
    description: "SOC 2 compliant with end-to-end encryption",
    icon: "Lock"
  },
  {
    title: "Global Scale",
    description: "Multi-region deployment with 99.9% uptime SLA",
    icon: "Globe"
  },
  {
    title: "AI-Powered",
    description: "Built on advanced LLMs with continuous learning",
    icon: "Sparkles"
  },
  {
    title: "Rapid Deployment",
    description: "Get started in minutes with guided setup",
    icon: "Rocket"
  }
];

// Customer segments
export const customerSegments = [
  {
    name: "Enterprise",
    description: "Fortune 500 companies trust SynteraIQ",
    features: ["Unlimited users", "Advanced security", "Dedicated support"]
  },
  {
    name: "Mid-Market",
    description: "Growing businesses scaling with AI",
    features: ["Flexible pricing", "Easy integration", "24/7 support"]
  },
  {
    name: "Startups",
    description: "Innovative teams building the future",
    features: ["Free tier available", "Developer-friendly", "Community support"]
  }
];

// Quick stats for credibility
export const platformStats = {
  users: "10,000+",
  enterprises: "100+",
  uptime: "99.9%",
  aiQueries: "1M+/day"
};

// Call-to-action configurations
export const ctaConfig = {
  primary: {
    text: "Start Free Trial",
    href: "/auth/signup",
    variant: "default" as const
  },
  secondary: {
    text: "Book a Demo",
    href: "/demo",
    variant: "outline" as const
  }
};