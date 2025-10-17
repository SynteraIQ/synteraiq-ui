"use client";

import Link from "next/link";
import { Button } from "@synteraiq/design-system";
import { ArrowRight, Shield, Clock, CheckCircle, TrendingUp, FileCheck, AlertTriangle, Zap, Lock, BarChart3 } from "lucide-react";

const complianceProcess = [
  "Regulatory requirement mapping",
  "Control implementation & documentation",
  "Continuous monitoring & testing",
  "Risk assessment & mitigation",
  "Audit preparation & response",
  "Remediation tracking & reporting",
  "Compliance certification management"
];

const benefits = [
  { icon: Shield, title: "99.9% Compliance Rate", description: "Achieve and maintain regulatory compliance consistently" },
  { icon: Clock, title: "80% Faster Audits", description: "Streamline audit preparation and response times" },
  { icon: AlertTriangle, title: "65% Risk Reduction", description: "Proactively identify and mitigate compliance risks" },
  { icon: BarChart3, title: "50% Cost Savings", description: "Reduce compliance management overhead significantly" }
];

export default function CompliancePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-purple-50 to-white">
        <div className="container mx-auto px-4 lg:px-6 py-20 lg:py-24">
          <div className="max-w-5xl mx-auto text-center">
            <div className="inline-flex items-center space-x-2 bg-purple-100 text-purple-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              <Shield className="w-4 h-4" />
              <span>Compliance Management</span>
            </div>

            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Turn compliance from a burden into
              <span className="block text-primary mt-2">a competitive advantage</span>
            </h1>

            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Automate compliance workflows, maintain audit-ready documentation, and stay ahead of regulatory changes with intelligent orchestration.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/demo">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white">
                  See compliance automation
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/resources/compliance-guide">
                <Button size="lg" variant="outline">
                  Download compliance playbook
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* The Challenge */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6">
                  The compliance complexity crisis
                </h2>
                <div className="space-y-4">
                  <p className="text-gray-600">
                    With evolving regulations and increasing scrutiny, organizations face mounting compliance challenges:
                  </p>
                  <ul className="space-y-3">
                    <li className="flex items-start space-x-3">
                      <span className="text-red-500">✕</span>
                      <span className="text-gray-700">Constantly changing regulatory requirements</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <span className="text-red-500">✕</span>
                      <span className="text-gray-700">Manual tracking across multiple jurisdictions</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <span className="text-red-500">✕</span>
                      <span className="text-gray-700">Fragmented documentation and evidence collection</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <span className="text-red-500">✕</span>
                      <span className="text-gray-700">Reactive approach to compliance violations</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <span className="text-red-500">✕</span>
                      <span className="text-gray-700">High cost of compliance management</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-8">
                <h3 className="font-semibold text-gray-900 mb-4">Compliance Reality Check</h3>
                <div className="space-y-4">
                  <div>
                    <div className="text-2xl font-bold text-gray-900">$14.8M</div>
                    <p className="text-sm text-gray-600">average cost of non-compliance per year</p>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">2.71x</div>
                    <p className="text-sm text-gray-600">higher cost of non-compliance vs compliance</p>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">58%</div>
                    <p className="text-sm text-gray-600">of organizations faced compliance violations last year</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* The Solution */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Intelligent compliance orchestration
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Transform your compliance program with automated workflows that ensure continuous adherence to regulations
            </p>
          </div>

          <div className="max-w-5xl mx-auto">
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h3 className="font-semibold text-gray-900 mb-6">Compliance Management Lifecycle</h3>
              <div className="space-y-4">
                {complianceProcess.map((step, index) => (
                  <div key={index} className="flex items-center space-x-4">
                    <div className="flex-shrink-0 w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-semibold">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <div className="h-12 bg-gray-50 rounded-lg flex items-center px-4">
                        <span className="text-gray-700">{step}</span>
                      </div>
                    </div>
                    <CheckCircle className="w-6 h-6 text-green-500" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Achieve compliance excellence
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <div key={index} className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
                    <Icon className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{benefit.title}</h3>
                  <p className="text-sm text-gray-600">{benefit.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-gradient-to-br from-purple-50 to-blue-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Comprehensive compliance capabilities
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  title: "Regulatory Intelligence",
                  description: "Stay updated with changing regulations and requirements automatically",
                },
                {
                  title: "Control Automation",
                  description: "Implement and monitor compliance controls across your organization",
                },
                {
                  title: "Evidence Management",
                  description: "Centralize documentation and maintain audit trails effortlessly",
                },
                {
                  title: "Risk Assessment",
                  description: "Identify and score compliance risks with AI-powered analytics",
                },
                {
                  title: "Audit Workflows",
                  description: "Streamline audit preparation with automated evidence collection",
                },
                {
                  title: "Real-Time Monitoring",
                  description: "Continuous compliance monitoring with instant violation alerts",
                },
              ].map((feature, index) => (
                <div key={index} className="bg-white rounded-xl p-6">
                  <Lock className="w-8 h-8 text-primary mb-3" />
                  <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-sm text-gray-600">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Regulations Supported */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Supporting global compliance requirements
              </h2>
              <p className="text-xl text-gray-600">
                Pre-built playbooks for major regulations and frameworks
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Data Privacy</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center">
                    <FileCheck className="w-4 h-4 text-green-500 mr-2" />
                    <span>GDPR</span>
                  </li>
                  <li className="flex items-center">
                    <FileCheck className="w-4 h-4 text-green-500 mr-2" />
                    <span>CCPA/CPRA</span>
                  </li>
                  <li className="flex items-center">
                    <FileCheck className="w-4 h-4 text-green-500 mr-2" />
                    <span>PIPEDA</span>
                  </li>
                  <li className="flex items-center">
                    <FileCheck className="w-4 h-4 text-green-500 mr-2" />
                    <span>LGPD</span>
                  </li>
                </ul>
              </div>

              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Financial Services</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center">
                    <FileCheck className="w-4 h-4 text-green-500 mr-2" />
                    <span>SOX</span>
                  </li>
                  <li className="flex items-center">
                    <FileCheck className="w-4 h-4 text-green-500 mr-2" />
                    <span>PCI DSS</span>
                  </li>
                  <li className="flex items-center">
                    <FileCheck className="w-4 h-4 text-green-500 mr-2" />
                    <span>Basel III</span>
                  </li>
                  <li className="flex items-center">
                    <FileCheck className="w-4 h-4 text-green-500 mr-2" />
                    <span>MiFID II</span>
                  </li>
                </ul>
              </div>

              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Industry Standards</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center">
                    <FileCheck className="w-4 h-4 text-green-500 mr-2" />
                    <span>ISO 27001</span>
                  </li>
                  <li className="flex items-center">
                    <FileCheck className="w-4 h-4 text-green-500 mr-2" />
                    <span>SOC 2</span>
                  </li>
                  <li className="flex items-center">
                    <FileCheck className="w-4 h-4 text-green-500 mr-2" />
                    <span>HIPAA</span>
                  </li>
                  <li className="flex items-center">
                    <FileCheck className="w-4 h-4 text-green-500 mr-2" />
                    <span>NIST</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ROI Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                The ROI of automated compliance
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-xl p-6 text-center">
                <div className="text-3xl font-bold text-primary mb-2">-80%</div>
                <p className="text-sm text-gray-600">Reduction in audit preparation time</p>
              </div>
              <div className="bg-white rounded-xl p-6 text-center">
                <div className="text-3xl font-bold text-primary mb-2">-65%</div>
                <p className="text-sm text-gray-600">Decrease in compliance violations</p>
              </div>
              <div className="bg-white rounded-xl p-6 text-center">
                <div className="text-3xl font-bold text-primary mb-2">-50%</div>
                <p className="text-sm text-gray-600">Lower compliance management costs</p>
              </div>
              <div className="bg-white rounded-xl p-6 text-center">
                <div className="text-3xl font-bold text-primary mb-2">100%</div>
                <p className="text-sm text-gray-600">Audit trail completeness</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Success Story */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-4xl mx-auto">
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl p-8 text-white">
              <h3 className="text-2xl font-bold mb-4">Success Story</h3>
              <blockquote className="text-lg mb-6">
                "SynteraIQ transformed our compliance from a constant struggle to a streamlined process. We passed our SOC 2 audit with zero findings and reduced our compliance team's workload by 70%."
              </blockquote>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">Sarah Thompson</p>
                  <p className="text-sm opacity-90">Chief Compliance Officer, FinTech Global</p>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold">$2.3M</div>
                  <p className="text-sm opacity-90">annual savings</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gray-900 text-white">
        <div className="container mx-auto px-4 lg:px-6 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">
            Make compliance your strategic advantage
          </h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            Join leading organizations using intelligent automation to achieve compliance excellence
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
                Speak with compliance expert
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}