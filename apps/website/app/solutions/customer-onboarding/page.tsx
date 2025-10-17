"use client";

import Link from "next/link";
import { Button } from "@synteraiq/design-system";
import { ArrowRight, Users, Clock, CheckCircle, TrendingUp, FileText, Shield, Zap, BarChart3 } from "lucide-react";

const processSteps = [
  "Initial contact & requirements gathering",
  "Documentation collection & verification",
  "Account setup & configuration",
  "Training & orientation",
  "First transaction & feedback",
  "Ongoing support & optimization"
];

const benefits = [
  { icon: Clock, title: "75% Faster Onboarding", description: "Reduce onboarding time from weeks to days" },
  { icon: TrendingUp, title: "90% Higher Completion Rate", description: "Minimize drop-offs with guided workflows" },
  { icon: Shield, title: "100% Compliance", description: "Built-in regulatory checks and audit trails" },
  { icon: Users, title: "3x Better Experience", description: "Delight customers with seamless processes" }
];

export default function CustomerOnboardingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50 to-white">
        <div className="container mx-auto px-4 lg:px-6 py-20 lg:py-24">
          <div className="max-w-5xl mx-auto text-center">
            <div className="inline-flex items-center space-x-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              <Users className="w-4 h-4" />
              <span>Customer Onboarding</span>
            </div>

            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Transform customer onboarding from
              <span className="block text-primary mt-2">a bottleneck to a competitive advantage</span>
            </h1>

            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Orchestrate multi-step, multi-party onboarding processes with intelligent playbooks that adapt to each customer's needs while ensuring compliance.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/demo">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white">
                  See onboarding demo
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/resources/onboarding-guide">
                <Button size="lg" variant="outline">
                  Download best practices guide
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
                  The onboarding challenge
                </h2>
                <div className="space-y-4">
                  <p className="text-gray-600">
                    Customer onboarding is often the first real interaction with your business. Yet for most organizations, it's a complex maze of:
                  </p>
                  <ul className="space-y-3">
                    <li className="flex items-start space-x-3">
                      <span className="text-red-500">✕</span>
                      <span className="text-gray-700">Manual data entry across multiple systems</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <span className="text-red-500">✕</span>
                      <span className="text-gray-700">Lengthy approval processes and delays</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <span className="text-red-500">✕</span>
                      <span className="text-gray-700">Poor visibility into onboarding status</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <span className="text-red-500">✕</span>
                      <span className="text-gray-700">Compliance risks and documentation gaps</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <span className="text-red-500">✕</span>
                      <span className="text-gray-700">High drop-off rates and customer frustration</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-8">
                <h3 className="font-semibold text-gray-900 mb-4">Industry Statistics</h3>
                <div className="space-y-4">
                  <div>
                    <div className="text-2xl font-bold text-gray-900">63%</div>
                    <p className="text-sm text-gray-600">of customers abandon onboarding due to complexity</p>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">22 days</div>
                    <p className="text-sm text-gray-600">average time to onboard a new B2B customer</p>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">$25,000</div>
                    <p className="text-sm text-gray-600">average cost per enterprise customer onboarding</p>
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
              Intelligent onboarding orchestration
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Transform your onboarding with automated playbooks that guide customers and teams through every step
            </p>
          </div>

          <div className="max-w-5xl mx-auto">
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h3 className="font-semibold text-gray-900 mb-6">Typical Onboarding Workflow</h3>
              <div className="space-y-4">
                {processSteps.map((step, index) => (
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
              Transform your onboarding experience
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
      <section className="py-20 bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Everything you need for seamless onboarding
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  title: "Smart Document Collection",
                  description: "Automatically request and verify required documents with AI-powered extraction",
                },
                {
                  title: "Multi-Party Coordination",
                  description: "Orchestrate between sales, legal, IT, and customer teams seamlessly",
                },
                {
                  title: "Conditional Workflows",
                  description: "Adapt the process based on customer type, region, and requirements",
                },
                {
                  title: "Real-Time Tracking",
                  description: "Give all stakeholders visibility into onboarding progress",
                },
                {
                  title: "Automated Communications",
                  description: "Send timely updates and reminders to keep everyone informed",
                },
                {
                  title: "Compliance Checks",
                  description: "Built-in KYC, AML, and other regulatory verifications",
                },
              ].map((feature, index) => (
                <div key={index} className="bg-white rounded-xl p-6">
                  <Zap className="w-8 h-8 text-primary mb-3" />
                  <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-sm text-gray-600">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Success Story */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-4xl mx-auto">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-8 text-white">
              <h3 className="text-2xl font-bold mb-4">Success Story</h3>
              <blockquote className="text-lg mb-6">
                "SynteraIQ transformed our customer onboarding from a 3-week nightmare to a 3-day delight. We've reduced drop-offs by 87% and our NPS score increased by 40 points."
              </blockquote>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">Jennifer Martinez</p>
                  <p className="text-sm opacity-90">VP of Customer Success, TechCorp</p>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold">10x</div>
                  <p className="text-sm opacity-90">ROI in 6 months</p>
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
            Ready to transform your customer onboarding?
          </h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            See how intelligent playbooks can revolutionize your onboarding process
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/demo">
              <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100">
                Schedule a demo
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" className="bg-transparent border-2 border-white text-white hover:bg-white/10">
                Talk to an expert
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}