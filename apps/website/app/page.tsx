"use client";

import Link from "next/link";
import { Button } from "@synteraiq/design-system";
import { ArrowRight, Play, Zap, Shield, Users, FileText, ChevronRight, Building2, Layers } from "lucide-react";
import { useState } from "react";

// Customer logos (using placeholder names - replace with actual logos)
const customerLogos = [
  { name: "Fortune 500 Bank", logo: "🏦" },
  { name: "Global Healthcare", logo: "🏥" },
  { name: "Manufacturing Corp", logo: "🏭" },
  { name: "Tech Enterprise", logo: "💻" },
  { name: "Government Agency", logo: "🏛️" },
  { name: "Retail Chain", logo: "🛍️" },
];

const workflows = [
  {
    title: "Customer Workflows",
    description: "Streamline multi-party processes with intelligent orchestration",
    icon: Users,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Operations Workflows",
    description: "Automate complex internal processes and approvals",
    icon: Layers,
    color: "bg-purple-50 text-purple-600",
  },
  {
    title: "Embedded Workflows",
    description: "Integrate playbooks directly into your applications",
    icon: Building2,
    color: "bg-green-50 text-green-600",
  },
];

const metrics = [
  { value: "95%", label: "Reduction in manual tasks" },
  { value: "81%", label: "Faster process completion" },
  { value: "54%", label: "Improvement in accuracy" },
  { value: "75%", label: "Increase in team capacity" },
];

export default function HomePage() {
  const [email, setEmail] = useState("");

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section - Moxo Style */}
      <section className="relative overflow-hidden bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto px-4 lg:px-6 py-20 lg:py-28">
          <div className="max-w-5xl mx-auto text-center">
            {/* Main Headline */}
            <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              The AI playbook orchestration platform for{" "}
              <span className="text-primary">enterprise operations</span>
            </h1>

            {/* Subheadline */}
            <p className="text-xl text-gray-600 mb-10 max-w-3xl mx-auto">
              Say goodbye to fragmented processes. Drive high-impact business outcomes with intelligent playbook orchestration.
            </p>

            {/* Email Signup Form */}
            <div className="max-w-md mx-auto mb-8">
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your work email"
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
                <Button className="bg-primary hover:bg-primary/90 px-6 py-3">
                  Get started
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
              <p className="text-sm text-gray-500 mt-3">
                Free 14-day trial • No credit card required
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex items-center justify-center gap-4 mb-12">
              <Link href="/demo">
                <Button variant="outline" size="lg">
                  <Play className="w-4 h-4 mr-2" />
                  See it in action
                </Button>
              </Link>
            </div>

            {/* Customer Logos */}
            <div className="pt-8 border-t border-gray-200">
              <p className="text-sm text-gray-500 mb-6">Trusted by leading enterprises worldwide</p>
              <div className="flex flex-wrap items-center justify-center gap-8 opacity-60">
                {customerLogos.map((customer, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <span className="text-2xl">{customer.logo}</span>
                    <span className="text-sm font-medium text-gray-700">{customer.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* From Manual to Intelligent Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              From manual coordination to intelligent orchestration
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Transform how your teams collaborate and execute with AI-powered playbooks
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {workflows.map((workflow, index) => (
              <div
                key={index}
                className="group relative bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-all cursor-pointer"
              >
                <div className={`inline-flex p-3 rounded-lg ${workflow.color} mb-4`}>
                  <workflow.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{workflow.title}</h3>
                <p className="text-gray-600 mb-4">{workflow.description}</p>
                <Link href={`/solutions/${workflow.title.toLowerCase().replace(' ', '-')}`}>
                  <span className="text-primary font-medium flex items-center group-hover:gap-2 transition-all">
                    Learn more
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </span>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The Smarter Way Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
                The smarter way to run complex business processes
              </h2>
              <p className="text-xl text-gray-600">
                Build, deploy, and optimize intelligent playbooks with enterprise-grade capabilities
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              {/* Features List */}
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Zap className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      Visual Playbook Builder
                    </h3>
                    <p className="text-gray-600">
                      Design complex workflows with our intuitive drag-and-drop interface. No coding required.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Shield className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      AI-Powered Optimization
                    </h3>
                    <p className="text-gray-600">
                      Leverage AI to continuously improve your playbooks based on performance data and patterns.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      Enterprise Integration
                    </h3>
                    <p className="text-gray-600">
                      Connect with 1000+ enterprise systems through pre-built connectors and APIs.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Users className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      Multi-Party Collaboration
                    </h3>
                    <p className="text-gray-600">
                      Orchestrate processes across teams, departments, and external stakeholders seamlessly.
                    </p>
                  </div>
                </div>
              </div>

              {/* Product Screenshot Placeholder */}
              <div className="relative">
                <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl p-8 shadow-lg">
                  <div className="bg-white rounded-lg shadow-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex space-x-2">
                        <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                        <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      </div>
                      <span className="text-sm text-gray-500">Playbook Builder</span>
                    </div>
                    <div className="space-y-3">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-4 bg-gray-200 rounded w-full"></div>
                      <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                      <div className="grid grid-cols-2 gap-3 mt-6">
                        <div className="h-20 bg-primary/10 rounded"></div>
                        <div className="h-20 bg-primary/10 rounded"></div>
                        <div className="h-20 bg-primary/10 rounded"></div>
                        <div className="h-20 bg-primary/10 rounded"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Success Stories */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Driving transformation across industries
            </h2>
            <p className="text-xl text-gray-600">
              See how leading organizations achieve breakthrough results with SynteraIQ
            </p>
          </div>

          <div className="max-w-5xl mx-auto">
            <div className="bg-white rounded-xl border border-gray-200 p-8">
              <div className="flex items-start space-x-2 mb-6">
                {[...Array(5)].map((_, i) => (
                  <svg key={i} className="w-6 h-6 text-yellow-400 fill-current" viewBox="0 0 20 20">
                    <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                  </svg>
                ))}
              </div>

              <blockquote className="text-lg text-gray-700 mb-6">
                "SynteraIQ transformed our operations completely. We've reduced process time by 70% and eliminated 95% of manual errors. The playbook orchestration is a game-changer for enterprise automation."
              </blockquote>

              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
                <div>
                  <p className="font-semibold text-gray-900">Sarah Chen</p>
                  <p className="text-sm text-gray-600">VP of Operations, Fortune 500 Financial Services</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Section */}
      <section className="py-20 bg-gradient-to-br from-primary to-primary/80 text-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              The impact speaks for itself
            </h2>
            <p className="text-xl opacity-90">
              Measurable results from day one
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 max-w-4xl mx-auto">
            {metrics.map((metric, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl lg:text-5xl font-bold mb-2">{metric.value}</div>
                <div className="text-sm lg:text-base opacity-90">{metric.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            Ready to transform your operations?
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Join leading enterprises using SynteraIQ to orchestrate intelligent playbooks at scale
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/demo">
              <Button size="lg" className="bg-primary hover:bg-primary/90">
                See it in action
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" variant="outline">
                Talk to an expert
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}