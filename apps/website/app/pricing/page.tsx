"use client";

import Link from "next/link";
import { Button } from "@synteraiq/design-system";
import { Check, ArrowRight, Building2, Users, Shield, Zap, Globe, BarChart3, Lock, Headphones } from "lucide-react";

const features = [
  {
    icon: Users,
    title: "Unlimited Users",
    description: "No limits on team members or departments"
  },
  {
    icon: Zap,
    title: "Unlimited Playbooks",
    description: "Create as many automated workflows as you need"
  },
  {
    icon: Globe,
    title: "Enterprise Integrations",
    description: "Connect with all your existing systems and tools"
  },
  {
    icon: Shield,
    title: "Advanced Security",
    description: "SOC 2, ISO 27001, and enterprise-grade encryption"
  },
  {
    icon: Lock,
    title: "Compliance Ready",
    description: "Built-in support for GDPR, HIPAA, SOX, and more"
  },
  {
    icon: Headphones,
    title: "Dedicated Support",
    description: "24/7 support with dedicated success manager"
  },
  {
    icon: BarChart3,
    title: "Advanced Analytics",
    description: "Custom dashboards and BI integration"
  },
  {
    icon: Building2,
    title: "White Label Options",
    description: "Customize branding to match your organization"
  }
];

const capabilities = [
  "Custom AI model training",
  "On-premise deployment options",
  "Multi-tenant architecture",
  "Role-based access control",
  "API access and webhooks",
  "Custom SLAs",
  "Priority feature development",
  "Bulk data import/export",
  "Disaster recovery",
  "Regional data residency"
];

const industries = [
  { name: "Airport Operations", logo: "✈️" },
  { name: "Engineering", logo: "⚙️" },
  { name: "Finance", logo: "💰" },
  { name: "Healthcare", logo: "🏥" },
  { name: "Government", logo: "🏛️" },
  { name: "Manufacturing", logo: "🏭" }
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto px-4 lg:px-6 py-20 lg:py-24">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center space-x-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              <Building2 className="w-4 h-4" />
              <span>Enterprise Solution</span>
            </div>

            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Enterprise-grade process orchestration
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              SynteraIQ is built for enterprises that need powerful, scalable, and secure process automation.
              Get custom pricing tailored to your organization's needs.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/contact">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white">
                  Contact Sales
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/demo">
                <Button size="lg" variant="outline">
                  Request Demo
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Enterprise Features */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Everything you need for enterprise success
              </h2>
              <p className="text-lg text-gray-600">
                Comprehensive features designed for complex organizations
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div key={index} className="bg-gray-50 rounded-xl p-6">
                    <Icon className="w-8 h-8 text-primary mb-3" />
                    <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                    <p className="text-sm text-gray-600">{feature.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities List */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Enterprise capabilities
              </h2>
              <p className="text-lg text-gray-600">
                Built to meet the demands of the world's largest organizations
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {capabilities.map((capability, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span className="text-gray-700">{capability}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="text-4xl font-bold text-primary mb-2">99.99%</div>
                <p className="text-gray-600">Uptime SLA</p>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-primary mb-2">SOC 2</div>
                <p className="text-gray-600">Type II Certified</p>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-primary mb-2">24/7</div>
                <p className="text-gray-600">Dedicated Support</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Industries Served */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Trusted by enterprises across industries
              </h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {industries.map((industry, index) => (
                <div key={index} className="bg-gray-50 rounded-lg p-4 text-center hover:bg-gray-100 transition-colors">
                  <div className="text-3xl mb-2">{industry.logo}</div>
                  <p className="text-sm font-medium text-gray-700">{industry.name}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Custom Pricing Section */}
      <section className="py-20 bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  Custom pricing for your organization
                </h2>
                <p className="text-lg text-gray-600">
                  Every enterprise is unique. We'll create a custom package that fits your specific needs,
                  scale, and budget.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg mb-3">
                    <Users className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">Volume-based pricing</h3>
                  <p className="text-sm text-gray-600">Scales with your usage and team size</p>
                </div>
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg mb-3">
                    <Shield className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">Flexible terms</h3>
                  <p className="text-sm text-gray-600">Annual or multi-year agreements available</p>
                </div>
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg mb-3">
                    <Headphones className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">Success partnership</h3>
                  <p className="text-sm text-gray-600">Dedicated team to ensure your success</p>
                </div>
              </div>

              <div className="text-center">
                <Link href="/contact">
                  <Button size="lg" className="bg-primary hover:bg-primary/90 text-white">
                    Get Custom Quote
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <p className="text-sm text-gray-600 mt-4">
                  Typical response time within 24 hours
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Success Metrics */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Proven enterprise results
              </h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-2">70%</div>
                <p className="text-sm text-gray-600">Reduction in process time</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-2">45%</div>
                <p className="text-sm text-gray-600">Cost savings on operations</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-2">95%</div>
                <p className="text-sm text-gray-600">User adoption rate</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-2">3.5x</div>
                <p className="text-sm text-gray-600">Average ROI in year one</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gray-900 text-white">
        <div className="container mx-auto px-4 lg:px-6 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">
            Ready to transform your enterprise operations?
          </h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            Join leading organizations using SynteraIQ to orchestrate complex processes with intelligence
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/contact">
              <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100">
                Contact Sales Team
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/demo">
              <Button size="lg" className="bg-transparent border-2 border-white text-white hover:bg-white/10">
                Schedule a Demo
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}