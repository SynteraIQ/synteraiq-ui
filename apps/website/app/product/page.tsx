"use client";

import Link from "next/link";
import { Button } from "@synteraiq/design-system";
import { ArrowRight, Check, Play, Zap, Shield, Brain, GitBranch, Layers, Target, Lock, Monitor, Database, Cloud, Workflow, FileText, Users, Bot, BarChart3, AlertCircle, Clock, ChevronRight } from "lucide-react";
import { useState } from "react";

const features = [
  {
    category: "Core Platform",
    items: [
      {
        icon: Play,
        title: "AI-Powered Playbooks",
        description: "Intelligent, self-learning automation templates powered by AI agents",
        details: [
          "500+ AI-enhanced templates",
          "Agent-driven process design",
          "Self-improving workflows",
          "AI performance insights",
        ],
      },
      {
        icon: Workflow,
        title: "Agentic Workflow Builder",
        description: "Design AI agent-driven processes with visual simplicity",
        details: [
          "No-code agent configuration",
          "AI-powered decision trees",
          "Multi-agent orchestration",
          "Real-time collaboration",
        ],
      },
      {
        icon: Brain,
        title: "AI Orchestration Engine",
        description: "Deploy autonomous AI agents for intelligent decision-making",
        details: [
          "Predictive agent optimization",
          "Intelligent task routing",
          "AI anomaly detection",
          "Natural language understanding",
        ],
      },
    ],
  },
  {
    category: "Integration & Connectivity",
    items: [
      {
        icon: GitBranch,
        title: "Integration Hub",
        description: "Connect with 1000+ enterprise systems and applications",
        details: [
          "Pre-built connectors",
          "REST & GraphQL APIs",
          "Webhook support",
          "Real-time data sync",
        ],
      },
      {
        icon: Database,
        title: "Data Management",
        description: "Unified data layer for all your business processes",
        details: [
          "Central data repository",
          "Data transformation tools",
          "Master data management",
          "Data quality monitoring",
        ],
      },
      {
        icon: Cloud,
        title: "BYOP Framework",
        description: "Bring Your Own Playbook - extend with custom code",
        details: [
          "Plugin marketplace",
          "Custom connector SDK",
          "Multiple language support",
          "Container-based isolation",
        ],
      },
    ],
  },
  {
    category: "Collaboration & Control",
    items: [
      {
        icon: Users,
        title: "Multi-Party Orchestration",
        description: "Coordinate processes across teams and organizations",
        details: [
          "External stakeholder portals",
          "Role-based workflows",
          "Collaborative workspaces",
          "Real-time notifications",
        ],
      },
      {
        icon: Shield,
        title: "Security & Compliance",
        description: "Enterprise-grade security with built-in compliance",
        details: [
          "SOC 2 Type II certified",
          "End-to-end encryption",
          "Audit logging",
          "GDPR & HIPAA compliant",
        ],
      },
      {
        icon: BarChart3,
        title: "Analytics & Insights",
        description: "Real-time monitoring and performance analytics",
        details: [
          "Process analytics dashboard",
          "Custom KPI tracking",
          "Bottleneck identification",
          "ROI measurement",
        ],
      },
    ],
  },
];

export default function ProductPage() {
  const [expandedFeature, setExpandedFeature] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto px-4 lg:px-6 py-20 lg:py-24">
          <div className="max-w-5xl mx-auto text-center">
            <div className="inline-flex items-center space-x-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-semibold mb-6">
              <Layers className="w-4 h-4" />
              <span>Product Overview</span>
            </div>

            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Everything you need to orchestrate
              <span className="block text-primary mt-2">intelligent playbooks at scale</span>
            </h1>

            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              A comprehensive platform that brings together workflow automation, AI orchestration, and enterprise integration in one unified solution.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/demo">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white">
                  See it in action
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/pricing">
                <Button size="lg" variant="outline">
                  View pricing
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      {features.map((category, categoryIndex) => (
        <section key={categoryIndex} className={`py-20 ${categoryIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
          <div className="container mx-auto px-4 lg:px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">{category.category}</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {category.items.map((feature, index) => {
                const Icon = feature.icon;
                const isExpanded = expandedFeature === `${categoryIndex}-${index}`;

                return (
                  <div
                    key={index}
                    className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-all cursor-pointer"
                    onClick={() => setExpandedFeature(isExpanded ? null : `${categoryIndex}-${index}`)}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                        <Icon className="w-6 h-6 text-primary" />
                      </div>
                      <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                    </div>

                    <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                    <p className="text-gray-600 mb-4">{feature.description}</p>

                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-gray-100">
                        <ul className="space-y-2">
                          {feature.details.map((detail, detailIndex) => (
                            <li key={detailIndex} className="flex items-start space-x-2">
                              <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                              <span className="text-sm text-gray-600">{detail}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ))}

      {/* Platform Architecture Section */}
      <section className="py-20 bg-gradient-to-br from-primary/5 to-primary/10">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
                Built for the Enterprise
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                A robust, scalable architecture designed to handle your most complex workflows
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-xl p-6 text-center">
                <div className="text-3xl font-bold text-primary mb-2">99.99%</div>
                <p className="text-sm text-gray-600">Uptime SLA</p>
              </div>
              <div className="bg-white rounded-xl p-6 text-center">
                <div className="text-3xl font-bold text-primary mb-2">&lt;100ms</div>
                <p className="text-sm text-gray-600">Average response time</p>
              </div>
              <div className="bg-white rounded-xl p-6 text-center">
                <div className="text-3xl font-bold text-primary mb-2">10M+</div>
                <p className="text-sm text-gray-600">Workflows processed daily</p>
              </div>
              <div className="bg-white rounded-xl p-6 text-center">
                <div className="text-3xl font-bold text-primary mb-2">256-bit</div>
                <p className="text-sm text-gray-600">AES encryption</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI Capabilities */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <div className="inline-flex items-center space-x-2 bg-purple-100 text-purple-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
                  <Bot className="w-4 h-4" />
                  <span>AI-Powered</span>
                </div>

                <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
                  Intelligence at every step
                </h2>

                <p className="text-lg text-gray-600 mb-6">
                  Our AI engine learns from your processes, optimizes workflows, and provides intelligent recommendations to continuously improve performance.
                </p>

                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <Check className="w-6 h-6 text-green-500 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-gray-900">Predictive Analytics</h4>
                      <p className="text-sm text-gray-600">Anticipate bottlenecks and optimize resource allocation</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Check className="w-6 h-6 text-green-500 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-gray-900">Smart Routing</h4>
                      <p className="text-sm text-gray-600">Automatically route tasks to the right people at the right time</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Check className="w-6 h-6 text-green-500 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-gray-900">Process Mining</h4>
                      <p className="text-sm text-gray-600">Discover optimization opportunities from historical data</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Check className="w-6 h-6 text-green-500 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-gray-900">Intelligent Automation</h4>
                      <p className="text-sm text-gray-600">Automate complex decision-making with confidence</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="relative">
                <div className="bg-gradient-to-br from-purple-100 to-blue-100 rounded-2xl p-8">
                  <div className="bg-white rounded-xl shadow-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm font-semibold text-gray-700">AI Performance Dashboard</span>
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="h-3 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full"></div>
                      <div className="h-3 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full w-4/5"></div>
                      <div className="h-3 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full w-3/4"></div>
                      <div className="grid grid-cols-3 gap-3 mt-6">
                        <div className="h-16 bg-purple-50 rounded flex items-center justify-center">
                          <span className="text-2xl font-bold text-purple-600">87%</span>
                        </div>
                        <div className="h-16 bg-blue-50 rounded flex items-center justify-center">
                          <span className="text-2xl font-bold text-blue-600">3.2x</span>
                        </div>
                        <div className="h-16 bg-green-50 rounded flex items-center justify-center">
                          <span className="text-2xl font-bold text-green-600">45%</span>
                        </div>
                      </div>
                    </div>
                  </div>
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
            See the platform in action
          </h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            Discover how SynteraIQ can transform your operations with intelligent playbook orchestration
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
                Contact sales
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}