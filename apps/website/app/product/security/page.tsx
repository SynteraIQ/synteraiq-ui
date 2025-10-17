"use client";

import Link from "next/link";
import { Button } from "@synteraiq/design-system";
import { ArrowRight, Shield, Lock, Key, Eye, FileCheck, Server, CheckCircle, Award } from "lucide-react";

const securityFeatures = [
  {
    icon: Lock,
    title: "End-to-End Encryption",
    description: "AES-256 encryption for data at rest and TLS 1.3 for data in transit",
  },
  {
    icon: Key,
    title: "Advanced Authentication",
    description: "Multi-factor authentication, SSO, and SAML 2.0 support",
  },
  {
    icon: Eye,
    title: "Audit Trails",
    description: "Complete visibility into all actions with immutable audit logs",
  },
  {
    icon: FileCheck,
    title: "Compliance Certifications",
    description: "SOC 2 Type II, ISO 27001, GDPR, and HIPAA compliant",
  },
  {
    icon: Server,
    title: "Infrastructure Security",
    description: "Hosted on AWS with redundancy across multiple availability zones",
  },
  {
    icon: Shield,
    title: "Threat Protection",
    description: "24/7 monitoring, DDoS protection, and automated threat detection",
  },
];

const certifications = [
  {
    name: "SOC 2 Type II",
    description: "Annual independent audit of security controls",
  },
  {
    name: "ISO 27001",
    description: "International standard for information security",
  },
  {
    name: "GDPR Compliant",
    description: "Full compliance with EU data protection regulations",
  },
  {
    name: "HIPAA Compliant",
    description: "Healthcare data security and privacy standards",
  },
  {
    name: "PCI DSS",
    description: "Payment card industry data security standards",
  },
  {
    name: "CCPA Compliant",
    description: "California Consumer Privacy Act compliance",
  },
];

const securityControls = [
  "Role-based access control (RBAC)",
  "IP whitelisting and geo-blocking",
  "Session management and timeout controls",
  "Password policies and rotation",
  "API rate limiting and throttling",
  "Vulnerability scanning and penetration testing",
  "Security incident response team",
  "Data loss prevention (DLP)",
  "Encrypted backups and disaster recovery",
  "Zero-trust network architecture",
];

export default function SecurityPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-white">
        <div className="container mx-auto px-4 lg:px-6 py-20 lg:py-24">
          <div className="max-w-5xl mx-auto text-center">
            <div className="inline-flex items-center space-x-2 bg-slate-100 text-slate-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              <Shield className="w-4 h-4" />
              <span>Enterprise Security</span>
            </div>

            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Bank-grade security for your
              <span className="block text-primary mt-2">most critical workflows</span>
            </h1>

            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Trust SynteraIQ with your sensitive business processes. We maintain the highest standards of security, compliance, and data protection.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/resources/security-whitepaper">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white">
                  Download security whitepaper
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/contact">
                <Button size="lg" variant="outline">
                  Talk to security team
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className="py-12 bg-white border-b">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto text-center">
            <div>
              <div className="text-3xl font-bold text-primary mb-2">99.99%</div>
              <p className="text-sm text-gray-600">Uptime SLA</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary mb-2">24/7</div>
              <p className="text-sm text-gray-600">Security monitoring</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary mb-2">Zero</div>
              <p className="text-sm text-gray-600">Data breaches</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary mb-2">256-bit</div>
              <p className="text-sm text-gray-600">AES encryption</p>
            </div>
          </div>
        </div>
      </section>

      {/* Security Features */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Comprehensive security at every layer
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Multiple layers of protection ensure your data and processes remain secure
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {securityFeatures.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="bg-white rounded-xl p-6 border border-gray-200">
                  <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-slate-700" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-sm text-gray-600">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Certifications */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Industry-leading compliance
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We maintain certifications for the most stringent regulatory requirements
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {certifications.map((cert, index) => (
              <div key={index} className="flex items-start space-x-3">
                <Award className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900">{cert.name}</h3>
                  <p className="text-sm text-gray-600">{cert.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security Controls */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6">
                  Enterprise-grade controls
                </h2>
                <p className="text-lg text-gray-600 mb-8">
                  Comprehensive security controls that protect your organization at every level, from user access to infrastructure.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {securityControls.map((control, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{control}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gradient-to-br from-slate-100 to-gray-100 rounded-2xl p-8">
                <div className="bg-white rounded-xl p-6 shadow-lg">
                  <h3 className="font-semibold text-gray-900 mb-4">Security Architecture</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                      <span className="text-sm">Application Layer</span>
                      <Lock className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                      <span className="text-sm">API Gateway</span>
                      <Shield className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                      <span className="text-sm">Data Layer</span>
                      <Key className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                      <span className="text-sm">Infrastructure</span>
                      <Server className="w-4 h-4 text-primary" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Data Privacy */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              Your data, your control
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              We believe in complete transparency and control over your data
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Eye className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Data Ownership</h3>
                <p className="text-sm text-gray-600">You own your data. Export or delete anytime.</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileCheck className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Data Residency</h3>
                <p className="text-sm text-gray-600">Choose where your data is stored globally.</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Privacy First</h3>
                <p className="text-sm text-gray-600">No third-party access to your data, ever.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-slate-800 to-gray-900 text-white">
        <div className="container mx-auto px-4 lg:px-6 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">
            Ready to secure your workflows?
          </h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            Learn more about our security practices and compliance certifications
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/resources/security-whitepaper">
              <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100">
                Get security whitepaper
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" className="bg-transparent border-2 border-white text-white hover:bg-white/10">
                Schedule security review
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}