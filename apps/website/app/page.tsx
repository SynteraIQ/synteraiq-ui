"use client";

import Link from "next/link";
import { Button } from "@synteraiq/design-system";
import { ArrowRight, Play, Zap, Shield, Users, FileText, ChevronRight, Building2, Layers, Brain, Clock, CheckCircle, Plane, DollarSign, Bell, Database, Mail, AlertCircle, BarChart3, Sparkles, Globe, TrendingUp } from "lucide-react";
import { useState } from "react";

// Real customer with GMR featured
const customerLogos = [
  { name: "GMR Airports", logo: "✈️", featured: true },
  { name: "Coming Soon", logo: "🏢" },
  { name: "Coming Soon", logo: "🏭" },
  { name: "Coming Soon", logo: "🏦" },
];

// Showcase GMR use cases
const featuredUseCases = [
  {
    icon: DollarSign,
    title: "CAPEX to PR Automation",
    description: "60% faster procurement cycles",
    department: "SPG"
  },
  {
    icon: Bell,
    title: "PO Tracking System",
    description: "Zero missed deadlines with AI alerts",
    department: "P&C"
  },
  {
    icon: Building2,
    title: "Space Allocation",
    description: "50% faster handover process",
    department: "Aero"
  },
  {
    icon: Brain,
    title: "FieldIQ for Engineers",
    description: "85% faster SOP access",
    department: "Engineering"
  }
];

const platformFeatures = [
  {
    icon: Sparkles,
    title: "Agentic AI Orchestration",
    description: "Deploy intelligent agents that autonomously route and make decisions",
    highlight: "Self-learning AI agents"
  },
  {
    icon: Layers,
    title: "AI Playbook Designer",
    description: "Build agent-driven workflows with visual simplicity",
    highlight: "No code required"
  },
  {
    icon: Globe,
    title: "Enterprise Integration Hub",
    description: "AI agents connect SAP, Oracle, SharePoint, and 1000+ systems",
    highlight: "Pre-built connectors"
  },
  {
    icon: Shield,
    title: "Enterprise-Grade Security",
    description: "SOC 2, ISO 27001 certified with complete audit trails",
    highlight: "Bank-level security"
  }
];

const metrics = [
  { value: "12+", label: "Live Use Cases", subtext: "at GMR" },
  { value: "121M+", label: "Passengers Served", subtext: "annually" },
  { value: "85%", label: "Process Efficiency", subtext: "improvement" },
  { value: "3mo", label: "ROI Period", subtext: "average" },
];

export default function HomePage() {
  const [activeUseCase, setActiveUseCase] = useState(0);

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section - Modern and Bold */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-purple-50">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
        </div>

        <div className="relative container mx-auto px-4 lg:px-6 py-20 lg:py-28">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              {/* Left Column - Content */}
              <div>
                {/* Badge */}
                <div className="inline-flex items-center space-x-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-semibold mb-6">
                  <Sparkles className="w-4 h-4" />
                  <span>Agentic Process Automation Platform</span>
                </div>

                {/* Main Headline */}
                <h1 className="text-4xl lg:text-5xl xl:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                  Transform enterprise operations with{" "}
                  <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
                    AI-powered playbooks
                  </span>
                </h1>

                {/* Subheadline */}
                <p className="text-xl text-gray-600 mb-8">
                  Deploy AI agents to orchestrate complex workflows across your enterprise.
                  Join GMR Airports and other industry leaders using agentic automation.
                </p>

                {/* CTA Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 mb-8">
                  <Link href="/demo">
                    <Button size="lg" className="bg-primary hover:bg-primary/90 text-white px-8">
                      See Live Demo
                      <Play className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                  <Link href="/sample-workflows">
                    <Button size="lg" variant="outline" className="px-8">
                      View AI Playbook Gallery
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>

                {/* Trust Indicators */}
                <div className="flex items-center space-x-6 text-sm text-gray-600">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Enterprise Ready</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>SOC 2 Certified</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>24/7 Support</span>
                  </div>
                </div>
              </div>

              {/* Right Column - Interactive Demo */}
              <div className="relative">
                <div className="bg-white rounded-2xl shadow-2xl p-6 border border-gray-100">
                  {/* Mini Workflow Visualization */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-gray-900">AI Agent Workflow: CAPEX Approval</h3>
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">Active</span>
                    </div>

                    {/* Workflow Steps */}
                    <div className="space-y-3">
                      {[
                        { step: "Request Initiated", status: "completed", time: "2 min ago" },
                        { step: "Budget Validation", status: "completed", time: "1 min ago" },
                        { step: "Manager Approval", status: "active", time: "In progress" },
                        { step: "Finance Review", status: "pending", time: "Waiting" },
                        { step: "PO Generation", status: "pending", time: "Automated" }
                      ].map((item, index) => (
                        <div key={index} className="flex items-center space-x-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${
                            item.status === 'completed' ? 'bg-green-500' :
                            item.status === 'active' ? 'bg-primary animate-pulse' :
                            'bg-gray-300'
                          }`}>
                            {item.status === 'completed' ? '✓' : index + 1}
                          </div>
                          <div className="flex-1">
                            <p className={`text-sm font-medium ${
                              item.status === 'active' ? 'text-primary' : 'text-gray-700'
                            }`}>{item.step}</p>
                            <p className="text-xs text-gray-500">{item.time}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary">70%</div>
                      <div className="text-xs text-gray-600">Faster</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-500">100%</div>
                      <div className="text-xs text-gray-600">Accurate</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">24/7</div>
                      <div className="text-xs text-gray-600">Active</div>
                    </div>
                  </div>
                </div>

                {/* Floating Elements */}
                <div className="absolute -top-4 -right-4 bg-green-500 text-white text-xs px-3 py-1 rounded-full">
                  Live Demo
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Showcase - GMR Featured */}
      <section className="py-20 bg-gradient-to-r from-gray-50 to-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <p className="text-sm text-primary font-semibold uppercase tracking-wider mb-2">Trusted by Industry Leaders</p>
              <h2 className="text-3xl font-bold text-gray-900">Powering AI-Driven Transformation</h2>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                <div>
                  <div className="flex items-center space-x-4 mb-6">
                    <span className="text-5xl">✈️</span>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900">GMR Airports</h3>
                      <p className="text-gray-600">Managing 121M+ passengers annually</p>
                    </div>
                  </div>
                  <p className="text-gray-700 mb-4">
                    Asia's largest private airport operator has deployed SynteraIQ's AI agents across their entire organizational hierarchy - from Airside Operations to Engineering MRO, from Finance CapEx to Vendor Management.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">12+ Divisions Automated</span>
                    <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm">Org-Wide Deployment</span>
                    <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm">Delhi & Hyderabad</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold text-primary">85%</div>
                    <p className="text-xs text-gray-600">Faster SOPs</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">60%</div>
                    <p className="text-xs text-gray-600">Cost Reduction</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">24/7</div>
                    <p className="text-xs text-gray-600">Automation</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 text-center">
              <p className="text-gray-500 text-sm">More enterprise customers coming soon</p>
            </div>
          </div>
        </div>
      </section>

      {/* GMR Success Story */}
      <section className="py-20 bg-gradient-to-b from-white to-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
                AI agents transforming airport operations
              </h2>
              <p className="text-xl text-gray-600">
                See how GMR Airports deployed agentic automation with SynteraIQ
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-2">
                {/* Left - Story */}
                <div className="p-8 lg:p-12">
                  <div className="flex items-center space-x-3 mb-6">
                    <Plane className="w-8 h-8 text-primary" />
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900">GMR Airports</h3>
                      <p className="text-gray-600">Asia's largest private airport operator</p>
                    </div>
                  </div>

                  <blockquote className="text-lg text-gray-700 mb-6">
                    "SynteraIQ's AI agents have revolutionized our operations. FieldIQ at Delhi Airport transformed how our engineering teams access SOPs, and we're now deploying AI-powered playbooks for 12+ critical processes at Hyderabad Airport."
                  </blockquote>

                  <div className="space-y-4 mb-6">
                    <div className="flex items-center space-x-3">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="text-gray-700">FieldIQ deployed at Delhi for engineering teams</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="text-gray-700">12+ AI playbooks live at Hyderabad Airport</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="text-gray-700">Handling 121M+ passengers annually</span>
                    </div>
                  </div>

                  <Link href="/customers">
                    <Button variant="outline" className="w-full">
                      Read Full Case Study
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>

                {/* Right - Metrics */}
                <div className="bg-gradient-to-br from-blue-50 to-purple-50 p-8 lg:p-12">
                  <h4 className="font-semibold text-gray-900 mb-6">AI-Powered Use Cases at GMR</h4>

                  <div className="space-y-4">
                    {featuredUseCases.map((useCase, index) => (
                      <div
                        key={index}
                        className={`bg-white rounded-lg p-4 cursor-pointer transition-all ${
                          activeUseCase === index ? 'ring-2 ring-primary shadow-md' : 'hover:shadow-md'
                        }`}
                        onClick={() => setActiveUseCase(index)}
                      >
                        <div className="flex items-start space-x-3">
                          <useCase.icon className="w-6 h-6 text-primary mt-0.5" />
                          <div className="flex-1">
                            <h5 className="font-semibold text-gray-900">{useCase.title}</h5>
                            <p className="text-sm text-gray-600">{useCase.description}</p>
                            <span className="inline-block mt-1 text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                              {useCase.department}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 text-center">
                    <Link href="/sample-workflows">
                      <span className="text-primary font-semibold hover:underline">
                        View all 12 AI playbooks →
                      </span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Features */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <div className="inline-flex items-center space-x-2 bg-purple-100 text-purple-700 px-4 py-2 rounded-full text-sm font-semibold mb-4">
                <Sparkles className="w-4 h-4" />
                <span>Platform Capabilities</span>
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
                Enterprise-ready from day one
              </h2>
              <p className="text-xl text-gray-600">
                Built by the team that scaled Harness.io from $0 to $90M+ ARR
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {platformFeatures.map((feature, index) => (
                <div key={index} className="group relative bg-gradient-to-br from-white to-gray-50 rounded-xl p-8 hover:shadow-2xl transition-all border border-gray-200 overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/5 to-purple-500/5 rounded-full blur-2xl" />
                  <div className="relative">
                    <div className="flex items-start space-x-4">
                      <div className="flex-shrink-0 w-14 h-14 bg-gradient-to-br from-primary to-purple-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                        <feature.icon className="w-7 h-7" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                        <p className="text-gray-600 mb-3 leading-relaxed">{feature.description}</p>
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span className="text-sm font-semibold text-gray-700">
                            {feature.highlight}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-12 text-center">
              <Link href="/product">
                <Button size="lg" variant="outline">
                  Explore All Features
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases Preview */}
      <section className="py-20 bg-gradient-to-b from-white to-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <div className="inline-flex items-center space-x-2 bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-semibold mb-4">
                <BarChart3 className="w-4 h-4" />
                <span>Proven Use Cases</span>
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
                Automate any enterprise process
              </h2>
              <p className="text-xl text-gray-600">
                From procurement to operations, we've automated it all
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { icon: DollarSign, title: "Procurement", count: "4 playbooks", color: "blue" },
                { icon: Building2, title: "Operations", count: "3 playbooks", color: "green" },
                { icon: Mail, title: "Communications", count: "2 playbooks", color: "purple" },
                { icon: Database, title: "Finance", count: "3 playbooks", color: "orange" }
              ].map((category, index) => (
                <div key={index} className={`bg-white rounded-xl p-6 border-2 border-${category.color}-100 hover:border-${category.color}-300 transition-all cursor-pointer group`}>
                  <div className={`w-12 h-12 bg-${category.color}-100 text-${category.color}-600 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <category.icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">{category.title}</h3>
                  <p className="text-sm text-gray-500">{category.count}</p>
                </div>
              ))}
            </div>

            <div className="mt-12 bg-gradient-to-br from-primary/5 to-purple-500/5 rounded-2xl p-8">
              <div className="text-center mb-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Explore GMR's 12 AI Playbooks</h3>
                <p className="text-gray-600">Interactive visualizations of agent-driven workflows in production</p>
              </div>
              <div className="flex justify-center">
                <Link href="/sample-workflows">
                  <Button size="lg" className="bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-white">
                    Explore AI Playbook Gallery
                    <Layers className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <div className="inline-flex items-center space-x-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold mb-4">
                <Clock className="w-4 h-4" />
                <span>Implementation Timeline</span>
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
                Go live in just 14 days
              </h2>
              <p className="text-xl text-gray-600">
                Our proven methodology gets you from zero to automation at enterprise speed
              </p>
            </div>

            <div className="relative">
              {/* Timeline */}
              <div className="absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-primary via-purple-500 to-green-500 hidden lg:block rounded-full" />

              <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {[
                  {
                    day: "Day 1-2",
                    title: "Discovery",
                    description: "Map processes & identify quick wins",
                    icon: FileText,
                    bgColor: "bg-primary",
                  },
                  {
                    day: "Day 3-7",
                    title: "Build",
                    description: "Design & configure playbooks",
                    icon: Layers,
                    bgColor: "bg-purple-600",
                  },
                  {
                    day: "Day 8-12",
                    title: "Connect",
                    description: "Integrate systems & test workflows",
                    icon: Zap,
                    bgColor: "bg-orange-500",
                  },
                  {
                    day: "Day 14",
                    title: "Launch",
                    description: "Deploy with confidence",
                    icon: Sparkles,
                    bgColor: "bg-green-500",
                  }
                ].map((step, index) => {
                  const IconComponent = step.icon;
                  return (
                    <div key={index} className="relative h-full">
                      <div className="bg-white rounded-xl p-6 text-center shadow-lg hover:shadow-xl transition-shadow h-full flex flex-col">
                        <div className={`w-16 h-16 ${step.bgColor} text-white rounded-full flex items-center justify-center mx-auto mb-4 relative`}>
                          <IconComponent className="w-8 h-8" />
                          <div className="absolute -top-1 -right-1 w-6 h-6 bg-white rounded-full flex items-center justify-center">
                            <span className="text-xs font-bold text-gray-900">{index + 1}</span>
                          </div>
                        </div>
                        <div className="text-sm font-bold text-primary mb-2">{step.day}</div>
                        <h3 className="font-bold text-gray-900 mb-2">{step.title}</h3>
                        <p className="text-sm text-gray-600 flex-grow">{step.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Section */}
      <section className="py-20 bg-gradient-to-br from-primary to-purple-600 text-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl lg:text-4xl font-bold mb-4">
                Real impact, measurable results
              </h2>
              <p className="text-xl opacity-90">
                Join the intelligent automation revolution
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {metrics.map((metric, index) => (
                <div key={index} className="text-center">
                  <div className="text-4xl lg:text-5xl font-bold mb-1">{metric.value}</div>
                  <div className="text-base font-medium mb-1">{metric.label}</div>
                  <div className="text-sm opacity-75">{metric.subtext}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 bg-gradient-to-br from-gray-900 to-gray-800 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-64 h-64 bg-primary/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl" />
        </div>

        <div className="relative container mx-auto px-4 lg:px-6">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <div className="inline-flex items-center space-x-2 bg-primary/20 text-white px-4 py-2 rounded-full text-sm font-semibold mb-6">
                <Sparkles className="w-4 h-4" />
                <span>Start Your Automation Journey</span>
              </div>
              <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6">
                Transform your enterprise in 14 days
              </h2>
              <p className="text-xl text-gray-300 max-w-3xl mx-auto">
                Join GMR Airports and other industry leaders who've revolutionized their operations with intelligent process orchestration
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 lg:p-12 border border-white/20">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
                <div className="bg-white rounded-2xl p-8 text-gray-900">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary to-purple-600 rounded-lg flex items-center justify-center text-white">
                      <Play className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold">Live Product Demo</h3>
                  </div>
                  <p className="text-gray-600 mb-6">
                    See your actual processes automated in a personalized 30-minute session with our solution architects.
                  </p>
                  <ul className="space-y-2 mb-6">
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="text-sm">Your workflows, your systems</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="text-sm">ROI calculation included</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="text-sm">Implementation roadmap</span>
                    </li>
                  </ul>
                  <Link href="/demo">
                    <Button className="w-full bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-white">
                      Book Your Demo
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>

                <div className="bg-white/5 backdrop-blur rounded-2xl p-8 border border-white/10">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-white">Enterprise Partnership</h3>
                  </div>
                  <p className="text-gray-300 mb-6">
                    Connect directly with our enterprise team for custom solutions and strategic implementation.
                  </p>
                  <ul className="space-y-2 mb-6">
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-green-400" />
                      <span className="text-sm text-gray-300">Dedicated success manager</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-green-400" />
                      <span className="text-sm text-gray-300">Priority implementation</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-green-400" />
                      <span className="text-sm text-gray-300">Custom integrations</span>
                    </li>
                  </ul>
                  <Link href="/contact">
                    <Button variant="outline" className="w-full border-white text-white hover:bg-white hover:text-gray-900">
                      Talk to Sales
                      <Mail className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="text-center border-t border-white/10 pt-8">
                <p className="text-gray-300 mb-4">
                  🎯 <span className="font-semibold text-white">Limited availability:</span> We're onboarding only 5 new enterprise customers this quarter
                </p>
                <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-gray-400">
                  <div className="flex items-center space-x-2">
                    <Shield className="w-4 h-4" />
                    <span>SOC 2 Type II</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Globe className="w-4 h-4" />
                    <span>99.9% SLA</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4" />
                    <span>24/7 Support</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}