"use client";

import Link from "next/link";
import { Button } from "../../../packages/ui-kit/components/button";
import {
  ArrowRight,
  CheckCircle,
  Zap,
  Shield,
  Users,
  BarChart3,
} from "lucide-react";
import { useState } from "react";

export default function HomePage() {
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-700 via-pink-500 to-blue-500 flex flex-col font-sans text-white">
      {/* Top Bar with Gradient */}
      <header className="w-full bg-gradient-to-r from-indigo-600 via-pink-500 to-red-400 py-4 px-8 flex items-center relative">
        {/* Logo on the left */}
        <div className="flex items-center gap-2 mr-8">
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect width="28" height="28" rx="6" fill="#111" />
            <circle cx="14" cy="14" r="7" fill="#a259ff" />
          </svg>
          <span className="ml-2 text-xl font-bold tracking-tight text-white">
            SynteraIQ
          </span>
        </div>
        <nav className="flex items-center gap-8 text-lg font-medium ml-auto relative">
          <a href="#" className="text-white hover:text-blue-800">
            Company
          </a>
          <a href="#" className="text-white hover:text-blue-800">
            Products
          </a>
          <div
            className="relative"
            onMouseEnter={() => setSolutionsOpen(true)}
            onMouseLeave={() => setSolutionsOpen(false)}
          >
            <button className="text-white hover:text-blue-800 focus:outline-none flex items-center gap-1">
              Solutions
              <svg
                className="w-4 h-4 ml-1"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
            {solutionsOpen && (
              <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-64 bg-white rounded-2xl shadow-xl z-50 text-center">
                <div className="text-xl font-semibold text-gray-900 py-6">
                  vijil trust audit
                </div>
              </div>
            )}
          </div>
          <a href="#" className="text-white hover:text-blue-800">
            Partners
          </a>
          <a href="#" className="text-white hover:text-blue-800">
            Blog
          </a>
          <a href="/contact" className="text-white hover:text-blue-800">
            Contact
          </a>
          <a href="/auth/register" className="ml-4">
            <button className="bg-[#181E29] text-white rounded-full px-8 py-3 font-medium text-lg">
              Try for free
            </button>
          </a>
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-20 bg-gradient-to-br from-blue-50 to-indigo-100 text-center px-6">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              AI-Driven Enterprise Workflows
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8 leading-relaxed">
              Build, deploy, and monitor AI assistants across domains like
              CapEx, Real Estate, and HR — all from a single, unified platform
              with enterprise-grade security.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="{`${process.env.NEXT_PUBLIC_ADMIN_URL || 'http://localhost:3000'}/auth/signin`} ">
                <Button
                  size="lg"
                  className="bg-blue-600 hover:bg-blue-700 text-lg px-8 py-3"
                >
                  Start Building
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link href="#demo">
                <Button
                  size="lg"
                  variant="outline"
                  className="text-lg px-8 py-3 text-black"
                >
                  Watch Demo
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-20 px-6 bg-white text-black">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold mb-4">
                Everything you need to build AI workflows
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                From simple automation to complex enterprise workflows,
                SynteraIQ provides the tools you need.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="p-6 border border-gray-200 rounded-lg hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <Zap className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold mb-3">
                  Workflow Automation
                </h3>
                <p className="text-gray-600">
                  Automate approval flows using Temporal with full visibility
                  and audit trails.
                </p>
              </div>

              <div className="p-6 border border-gray-200 rounded-lg hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold mb-3">
                  Modular Assistants
                </h3>
                <p className="text-gray-600">
                  Domain-specific or bring-your-own agents. Launch on custom
                  subdomains.
                </p>
              </div>

              <div className="p-6 border border-gray-200 rounded-lg hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Enterprise RBAC</h3>
                <p className="text-gray-600">
                  Multi-tenant access control with audit logs and SLA
                  dashboards.
                </p>
              </div>

              <div className="p-6 border border-gray-200 rounded-lg hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                  <BarChart3 className="w-6 h-6 text-orange-600" />
                </div>
                <h3 className="text-xl font-semibold mb-3">
                  Analytics & Monitoring
                </h3>
                <p className="text-gray-600">
                  Real-time insights into workflow performance and AI assistant
                  usage.
                </p>
              </div>

              <div className="p-6 border border-gray-200 rounded-lg hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
                  <CheckCircle className="w-6 h-6 text-red-600" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Compliance Ready</h3>
                <p className="text-gray-600">
                  Built-in compliance features for SOX, GDPR, and industry
                  regulations.
                </p>
              </div>

              <div className="p-6 border border-gray-200 rounded-lg hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                  <ArrowRight className="w-6 h-6 text-indigo-600" />
                </div>
                <h3 className="text-xl font-semibold mb-3">API First</h3>
                <p className="text-gray-600">
                  RESTful APIs and webhooks for seamless integration with your
                  existing systems.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Use Cases Section */}
        <section id="use-cases" className="py-20 px-6 bg-gray-50 text-black">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold mb-4">
                Trusted by enterprises worldwide
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                See how leading companies are transforming their operations with
                SynteraIQ.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-white p-8 rounded-lg shadow-sm">
                <h3 className="text-xl font-semibold mb-4 text-blue-600">
                  CapEx Approvals
                </h3>
                <p className="text-gray-600 mb-4">
                  Multi-level investment approval workflows with automated risk
                  assessment and compliance tracking.
                </p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    Automated budget validation
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    Multi-level approval routing
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    Real-time audit trails
                  </li>
                </ul>
              </div>

              <div className="bg-white p-8 rounded-lg shadow-sm">
                <h3 className="text-xl font-semibold mb-4 text-green-600">
                  Real Estate
                </h3>
                <p className="text-gray-600 mb-4">
                  Document review, lease abstraction, and legal workflow
                  automation for property management.
                </p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    Automated document analysis
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    Lease term extraction
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    Compliance monitoring
                  </li>
                </ul>
              </div>

              <div className="bg-white p-8 rounded-lg shadow-sm">
                <h3 className="text-xl font-semibold mb-4 text-purple-600">
                  Tax & HR
                </h3>
                <p className="text-gray-600 mb-4">
                  Risk classification, onboarding automation, and policy
                  handling for human resources.
                </p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    Automated risk assessment
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    Streamlined onboarding
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    Policy compliance tracking
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section
          id="contact"
          className="py-20 px-6 bg-blue-600 text-white text-center"
        >
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold mb-4">
              Ready to transform your workflows?
            </h2>
            <p className="text-xl mb-8 opacity-90">
              Join leading enterprises that are already using SynteraIQ to
              automate their operations.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth/signin">
                <Button
                  size="lg"
                  variant="secondary"
                  className="text-lg px-8 py-3"
                >
                  Start Free Trial
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link href="#demo">
                <Button
                  size="lg"
                  variant="outline"
                  className="text-lg px-8 py-3 border-white text-black hover:bg-white hover:text-blue-600"
                >
                  Schedule Demo
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="text-xl font-extrabold text-blue-400 mb-4">
                SynteraIQ
              </div>
              <p className="text-gray-400 text-sm">
                AI-driven enterprise workflows for the modern organization.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>
                  <Link
                    href="#features"
                    className="hover:text-white transition-colors"
                  >
                    Features
                  </Link>
                </li>
                <li>
                  <Link
                    href="#use-cases"
                    className="hover:text-white transition-colors"
                  >
                    Use Cases
                  </Link>
                </li>
                <li>
                  <Link
                    href="#pricing"
                    className="hover:text-white transition-colors"
                  >
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link
                    href="/docs"
                    className="hover:text-white transition-colors"
                  >
                    Documentation
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>
                  <Link
                    href="/about"
                    className="hover:text-white transition-colors"
                  >
                    About
                  </Link>
                </li>
                <li>
                  <Link
                    href="/blog"
                    className="hover:text-white transition-colors"
                  >
                    Blog
                  </Link>
                </li>
                <li>
                  <Link
                    href="/careers"
                    className="hover:text-white transition-colors"
                  >
                    Careers
                  </Link>
                </li>
                <li>
                  <Link
                    href="/contact"
                    className="hover:text-white transition-colors"
                  >
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>
                  <Link
                    href="/help"
                    className="hover:text-white transition-colors"
                  >
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link
                    href="/status"
                    className="hover:text-white transition-colors"
                  >
                    Status
                  </Link>
                </li>
                <li>
                  <Link
                    href="/security"
                    className="hover:text-white transition-colors"
                  >
                    Security
                  </Link>
                </li>
                <li>
                  <Link
                    href="/privacy"
                    className="hover:text-white transition-colors"
                  >
                    Privacy
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            &copy; 2024 SynteraIQ. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
