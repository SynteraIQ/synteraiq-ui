"use client";

import Link from "next/link";
import { Button } from "@synteraiq/design-system";
import { ArrowRight, Play, Layers, GitBranch, Shield, Clock, Users, Check, ChevronRight, Zap, Target, Brain, Database } from "lucide-react";

const playbookCategories = [
  {
    name: "Customer Operations",
    icon: Users,
    playbooks: [
      { name: "Customer Onboarding", processes: 15, avgTime: "2 days" },
      { name: "Account Management", processes: 12, avgTime: "Ongoing" },
      { name: "Support Ticket Resolution", processes: 8, avgTime: "4 hours" },
      { name: "Contract Renewal", processes: 10, avgTime: "1 week" },
    ],
  },
  {
    name: "Financial Operations",
    icon: Database,
    playbooks: [
      { name: "Invoice Processing", processes: 8, avgTime: "30 min" },
      { name: "Expense Approval", processes: 6, avgTime: "2 hours" },
      { name: "Budget Planning", processes: 12, avgTime: "2 weeks" },
      { name: "Audit Compliance", processes: 20, avgTime: "1 month" },
    ],
  },
  {
    name: "HR Operations",
    icon: Target,
    playbooks: [
      { name: "Employee Onboarding", processes: 25, avgTime: "1 week" },
      { name: "Performance Reviews", processes: 10, avgTime: "2 weeks" },
      { name: "Leave Management", processes: 5, avgTime: "1 day" },
      { name: "Recruitment Process", processes: 15, avgTime: "3 weeks" },
    ],
  },
  {
    name: "IT Operations",
    icon: Shield,
    playbooks: [
      { name: "Incident Management", processes: 8, avgTime: "2 hours" },
      { name: "Change Management", processes: 12, avgTime: "1 week" },
      { name: "Access Management", processes: 6, avgTime: "30 min" },
      { name: "Asset Management", processes: 10, avgTime: "Ongoing" },
    ],
  },
];

const features = [
  {
    icon: Layers,
    title: "Pre-built Templates",
    description: "500+ ready-to-use playbook templates for common business processes",
  },
  {
    icon: GitBranch,
    title: "Version Control",
    description: "Track changes, rollback to previous versions, and manage playbook evolution",
  },
  {
    icon: Brain,
    title: "AI Optimization",
    description: "Continuously improve playbook performance with AI-driven insights",
  },
  {
    icon: Shield,
    title: "Compliance Built-in",
    description: "Ensure regulatory compliance with audit trails and security controls",
  },
];

export default function PlaybooksPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto px-4 lg:px-6 py-20 lg:py-24">
          <div className="max-w-5xl mx-auto text-center">
            <div className="inline-flex items-center space-x-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-semibold mb-6">
              <Play className="w-4 h-4" />
              <span>Intelligent Playbooks</span>
            </div>

            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Pre-built playbooks for every
              <span className="block text-primary mt-2">business process</span>
            </h1>

            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Start with our library of 500+ intelligent playbooks or create your own. Each playbook is versioned, customizable, and continuously optimized by AI.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/demo">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white">
                  Browse playbook library
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/product/workflow-builder">
                <Button size="lg" variant="outline">
                  Build custom playbook
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section className="py-20 bg-white border-b">
        <div className="container mx-auto px-4 lg:px-6">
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

      {/* Playbook Categories */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Explore our playbook library
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Industry-specific templates ready to deploy in minutes
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {playbookCategories.map((category, index) => {
              const Icon = category.icon;
              return (
                <div key={index} className="bg-white rounded-xl border border-gray-200 p-6">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900">{category.name}</h3>
                  </div>

                  <div className="space-y-3">
                    {category.playbooks.map((playbook, pIndex) => (
                      <div key={pIndex} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer group">
                        <div>
                          <h4 className="font-medium text-gray-900 group-hover:text-primary transition-colors">
                            {playbook.name}
                          </h4>
                          <p className="text-sm text-gray-600">
                            {playbook.processes} processes • {playbook.avgTime} avg completion
                          </p>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-primary transition-colors" />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-center mt-12">
            <Button variant="outline" size="lg">
              View all 500+ playbooks
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
                From template to production in minutes
              </h2>
              <p className="text-xl text-gray-600">
                Deploy intelligent playbooks with just a few clicks
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {[
                { step: "1", title: "Select Template", description: "Choose from our library or start from scratch" },
                { step: "2", title: "Customize", description: "Tailor the playbook to your specific needs" },
                { step: "3", title: "Test & Validate", description: "Run simulations and validate logic" },
                { step: "4", title: "Deploy", description: "Launch to production with one click" },
              ].map((item, index) => (
                <div key={index} className="text-center">
                  <div className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center text-lg font-bold mb-4 mx-auto">
                    {item.step}
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-sm text-gray-600">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 bg-gradient-to-br from-primary/5 to-primary/10">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-6">
                  Why choose SynteraIQ playbooks?
                </h2>
                <div className="space-y-4">
                  {[
                    "Reduce implementation time by 90% with pre-built templates",
                    "Ensure compliance with built-in audit trails and controls",
                    "Continuously improve with AI-powered optimization",
                    "Scale across teams with version control and governance",
                    "Integrate with 1000+ enterprise systems out of the box",
                  ].map((benefit, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <Check className="w-6 h-6 text-green-500 flex-shrink-0" />
                      <p className="text-gray-700">{benefit}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative">
                <div className="bg-white rounded-xl shadow-xl p-8">
                  <div className="text-center mb-6">
                    <div className="text-4xl font-bold text-primary mb-2">85%</div>
                    <p className="text-gray-600">Average reduction in process time</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-gray-900">2 hrs</div>
                      <p className="text-sm text-gray-600">Average setup time</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-gray-900">10x</div>
                      <p className="text-sm text-gray-600">ROI in first year</p>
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
            Start with intelligent playbooks today
          </h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            Deploy your first playbook in minutes and see immediate results
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup">
              <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100">
                Start free trial
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/demo">
              <Button size="lg" className="bg-transparent border-2 border-white text-white hover:bg-white/10">
                Schedule demo
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}