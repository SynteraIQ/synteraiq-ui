"use client";

import Link from "next/link";
import { Button } from "@synteraiq/design-system";
import { ArrowRight, DollarSign, Clock, Shield, Users, BarChart3, AlertCircle, CheckCircle, Zap, TrendingUp, FileText, Lock } from "lucide-react";

const useCases = [
  {
    title: "Capital Expenditure Management",
    description: "Orchestrate CapEx approval workflows, budget tracking, and investment analysis across departments",
    benefits: ["60% faster approval cycles", "Real-time budget visibility", "Automated compliance checks"]
  },
  {
    title: "Financial Close & Reporting",
    description: "Streamline month-end close processes, consolidation, and regulatory reporting",
    benefits: ["50% reduction in close time", "Automated reconciliation", "Error-free reporting"]
  },
  {
    title: "Accounts Payable & Receivable",
    description: "Automate invoice processing, payment approvals, and collections management",
    benefits: ["80% faster invoice processing", "Improved cash flow", "Reduced payment errors"]
  },
  {
    title: "Audit & Compliance",
    description: "Manage internal audits, SOX compliance, and regulatory requirements with full traceability",
    benefits: ["100% audit readiness", "Complete documentation", "Automated control testing"]
  }
];

const metrics = [
  { value: "70%", label: "Reduction in manual processes" },
  { value: "45%", label: "Faster financial close" },
  { value: "90%", label: "Improvement in compliance scores" },
  { value: "3.2x", label: "ROI in first year" }
];

const challenges = [
  "Complex approval hierarchies and delegation of authority",
  "Manual data entry and reconciliation across multiple systems",
  "Stringent regulatory compliance and audit requirements",
  "Lack of real-time visibility into financial metrics",
  "Inefficient collaboration between finance and business units",
  "Managing exceptions and edge cases in financial processes"
];

export default function FinancePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-green-50 via-white to-white">
        <div className="container mx-auto px-4 lg:px-6 py-20 lg:py-24">
          <div className="max-w-5xl mx-auto text-center">
            <div className="inline-flex items-center space-x-2 bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              <DollarSign className="w-4 h-4" />
              <span>Finance</span>
            </div>

            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Transform finance operations with
              <span className="block text-primary mt-2">intelligent process orchestration</span>
            </h1>

            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Automate complex financial workflows, ensure compliance, and gain real-time insights while reducing costs and accelerating decision-making.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/demo">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white">
                  See finance automation demo
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/resources/finance-playbook">
                <Button size="lg" variant="outline">
                  Download finance playbook
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-20 right-10 w-72 h-72 bg-green-100 rounded-full opacity-20 blur-3xl" />
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-primary/20 rounded-full opacity-20 blur-3xl" />
      </section>

      {/* Industry Challenges */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                The evolving challenges in finance
              </h2>
              <p className="text-xl text-gray-600">
                Finance teams face increasing pressure to do more with less while ensuring accuracy and compliance
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {challenges.map((challenge, index) => (
                <div key={index} className="flex items-start space-x-3 bg-white rounded-lg p-4">
                  <AlertCircle className="w-5 h-5 text-yellow-500 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">{challenge}</span>
                </div>
              ))}
            </div>

            <div className="mt-12 bg-white rounded-xl p-8">
              <h3 className="font-semibold text-gray-900 mb-4">Finance Reality Check</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <div className="text-2xl font-bold text-gray-900">73%</div>
                  <p className="text-sm text-gray-600">Of finance time spent on manual tasks</p>
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">$7.1B</div>
                  <p className="text-sm text-gray-600">Annual cost of financial compliance</p>
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">59%</div>
                  <p className="text-sm text-gray-600">Of CFOs lack real-time visibility</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Automate critical finance processes
              </h2>
              <p className="text-xl text-gray-600">
                Pre-built playbooks for core financial workflows
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {useCases.map((useCase, index) => (
                <div key={index} className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">{useCase.title}</h3>
                  <p className="text-gray-600 mb-4">{useCase.description}</p>
                  <ul className="space-y-2">
                    {useCase.benefits.map((benefit, idx) => (
                      <li key={idx} className="flex items-center text-sm">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                        <span className="text-gray-700">{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Solution Features */}
      <section className="py-20 bg-gradient-to-br from-green-50 to-blue-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Purpose-built for finance teams
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: Lock,
                  title: "SOX Compliance Built-In",
                  description: "Automated controls, segregation of duties, and audit trails"
                },
                {
                  icon: TrendingUp,
                  title: "Real-Time Analytics",
                  description: "Live dashboards, KPIs, and predictive financial insights"
                },
                {
                  icon: Shield,
                  title: "Risk Management",
                  description: "Automated risk assessment and mitigation workflows"
                },
                {
                  icon: Users,
                  title: "Approval Orchestration",
                  description: "Dynamic routing based on amount, type, and business rules"
                },
                {
                  icon: FileText,
                  title: "Document Management",
                  description: "Centralized repository with version control and retention"
                },
                {
                  icon: Zap,
                  title: "Exception Handling",
                  description: "Intelligent routing and resolution of edge cases"
                }
              ].map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div key={index} className="bg-white rounded-xl p-6">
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

      {/* Finance Functions */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Supporting all finance functions
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Corporate Finance</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span>FP&A processes</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span>Budget management</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span>Capital allocation</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span>Strategic planning</span>
                  </li>
                </ul>
              </div>

              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Accounting</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span>General ledger</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span>Journal entries</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span>Reconciliation</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span>Financial reporting</span>
                  </li>
                </ul>
              </div>

              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Treasury</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span>Cash management</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span>Working capital</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span>Risk hedging</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span>Investment management</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compliance & Standards */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Built-in compliance for global standards
              </h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                "SOX", "GAAP", "IFRS", "Basel III",
                "GDPR", "SEC", "FASB", "PCAOB",
                "IRS", "COSO", "ISO 27001", "SOC 2"
              ].map((standard, index) => (
                <div key={index} className="bg-white rounded-lg p-4 text-center">
                  <Shield className="w-6 h-6 text-primary mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-700">{standard}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Metrics */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Measurable impact on finance operations
              </h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {metrics.map((metric, index) => (
                <div key={index} className="text-center">
                  <div className="text-3xl font-bold text-primary mb-2">{metric.value}</div>
                  <p className="text-sm text-gray-600">{metric.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-16 bg-gradient-to-r from-green-600 to-blue-600 rounded-xl p-8 text-white">
              <h3 className="text-2xl font-bold mb-4">Customer Success Story</h3>
              <blockquote className="text-lg mb-6">
                "SynteraIQ transformed our finance operations completely. We reduced our month-end close from 10 days to 4 days, achieved 100% SOX compliance, and saved over $2M annually in operational costs. The platform has become mission-critical for our finance team."
              </blockquote>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">Maria Rodriguez</p>
                  <p className="text-sm opacity-90">CFO, Fortune 500 Company</p>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold">$2M+</div>
                  <p className="text-sm opacity-90">Annual savings</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Integration Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Seamless integration with finance systems
              </h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                "SAP",
                "Oracle",
                "NetSuite",
                "Workday",
                "QuickBooks",
                "Salesforce",
                "Tableau",
                "Power BI"
              ].map((system, index) => (
                <div key={index} className="bg-white rounded-lg p-4 text-center">
                  <CheckCircle className="w-6 h-6 text-green-500 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-700">{system}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gray-900 text-white">
        <div className="container mx-auto px-4 lg:px-6 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">
            Ready to modernize your finance operations?
          </h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            Join leading finance teams using intelligent automation to drive efficiency and compliance
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/demo">
              <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100">
                Schedule your demo
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" className="bg-transparent border-2 border-white text-white hover:bg-white/10">
                Talk to finance experts
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}