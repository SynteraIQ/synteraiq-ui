"use client";

import Link from "next/link";
import { Button } from "@synteraiq/design-system";
import { ArrowRight, GitBranch, Database, Cloud, Shield, Zap, Globe, Server, Code, Check } from "lucide-react";

const integrationCategories = [
  {
    name: "CRM & Sales",
    count: "25+ integrations",
    popular: ["Salesforce", "HubSpot", "Pipedrive", "Microsoft Dynamics", "Zoho CRM"],
  },
  {
    name: "Communication",
    count: "30+ integrations",
    popular: ["Microsoft Teams", "Slack", "Email", "Zoom", "Google Workspace"],
  },
  {
    name: "Finance & ERP",
    count: "20+ integrations",
    popular: ["SAP", "Oracle", "QuickBooks", "NetSuite", "Xero"],
  },
  {
    name: "HR & Payroll",
    count: "15+ integrations",
    popular: ["Workday", "ADP", "BambooHR", "Greenhouse", "Gusto"],
  },
  {
    name: "Cloud Storage",
    count: "10+ integrations",
    popular: ["Google Drive", "Dropbox", "Box", "OneDrive", "SharePoint"],
  },
  {
    name: "Development",
    count: "40+ integrations",
    popular: ["GitHub", "Jira", "GitLab", "Bitbucket", "Jenkins"],
  },
];

const features = [
  {
    icon: Zap,
    title: "AI-Powered Sync",
    description: "AI agents keep data synchronized across all your systems in real-time",
  },
  {
    icon: Shield,
    title: "Secure APIs",
    description: "Enterprise-grade security with OAuth 2.0 and encrypted connections",
  },
  {
    icon: Code,
    title: "Agent Webhooks",
    description: "Deploy AI agents with custom webhooks for intelligent integrations",
  },
  {
    icon: Database,
    title: "Intelligent Mapping",
    description: "AI-driven field mapping and autonomous data transformation",
  },
];

export default function IntegrationsPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-green-50 to-white">
        <div className="container mx-auto px-4 lg:px-6 py-20 lg:py-24">
          <div className="max-w-5xl mx-auto text-center">
            <div className="inline-flex items-center space-x-2 bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              <GitBranch className="w-4 h-4" />
              <span>Integration Hub</span>
            </div>

            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Connect everything,
              <span className="block text-primary mt-2">automate anything</span>
            </h1>

            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              1000+ pre-built integrations to connect SynteraIQ with all your enterprise systems. Plus, build custom connections with our flexible API framework.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/demo">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white">
                  Explore integrations
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/docs/api">
                <Button size="lg" variant="outline">
                  API documentation
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Integration Stats */}
      <section className="py-12 bg-white border-b">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto text-center">
            <div>
              <div className="text-3xl font-bold text-primary mb-2">1000+</div>
              <p className="text-sm text-gray-600">Integrations</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary mb-2">50M+</div>
              <p className="text-sm text-gray-600">API calls/day</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary mb-2">99.9%</div>
              <p className="text-sm text-gray-600">Uptime SLA</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary mb-2">&lt; 100ms</div>
              <p className="text-sm text-gray-600">Avg latency</p>
            </div>
          </div>
        </div>
      </section>

      {/* Integration Categories */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Integrate with your entire tech stack
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Pre-built connectors for all major enterprise applications
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {integrationCategories.map((category, index) => (
              <div key={index} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-all">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">{category.name}</h3>
                  <span className="text-sm text-gray-500">{category.count}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {category.popular.map((app, appIndex) => (
                    <span key={appIndex} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">
                      {app}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <p className="text-gray-600 mb-4">Don't see your integration?</p>
            <Button variant="outline">
              Request an integration
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Enterprise-grade integration capabilities
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg mb-4">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-sm text-gray-600">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* API & Custom Integration */}
      <section className="py-20 bg-gradient-to-br from-gray-900 to-gray-800 text-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold mb-6">
                  Build custom integrations with our API
                </h2>
                <p className="text-lg opacity-90 mb-6">
                  When you need something unique, our comprehensive REST API and webhook system let you build exactly what you need.
                </p>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <Check className="w-6 h-6 text-green-400 flex-shrink-0" />
                    <span>RESTful API with comprehensive documentation</span>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Check className="w-6 h-6 text-green-400 flex-shrink-0" />
                    <span>Webhook events for real-time notifications</span>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Check className="w-6 h-6 text-green-400 flex-shrink-0" />
                    <span>SDKs for popular programming languages</span>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Check className="w-6 h-6 text-green-400 flex-shrink-0" />
                    <span>Sandbox environment for testing</span>
                  </div>
                </div>
                <div className="mt-8">
                  <Link href="/docs/api">
                    <Button className="bg-white text-gray-900 hover:bg-gray-100">
                      View API docs
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="bg-gray-900 rounded-lg p-6 font-mono text-sm">
                <div className="text-green-400 mb-2">// Example API Request</div>
                <div className="text-gray-300">
                  <div>POST /api/v1/playbooks/execute</div>
                  <div className="mt-2">{`{`}</div>
                  <div className="ml-4">"playbook_id": "customer_onboarding",</div>
                  <div className="ml-4">"data": {`{`}</div>
                  <div className="ml-8">"customer_name": "Acme Corp",</div>
                  <div className="ml-8">"tier": "enterprise"</div>
                  <div className="ml-4">{`}`}</div>
                  <div>{`}`}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-white">
        <div className="container mx-auto px-4 lg:px-6 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">
            Connect your systems today
          </h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            Start integrating in minutes with our pre-built connectors
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup">
              <Button size="lg" className="bg-white text-primary hover:bg-gray-100">
                Start free trial
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" className="bg-transparent border-2 border-white text-white hover:bg-white/10">
                Talk to integration specialist
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}