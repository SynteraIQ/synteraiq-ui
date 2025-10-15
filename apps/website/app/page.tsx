"use client";

import Link from "next/link";
import { Button, Card } from "@synteraiq/design-system";
import {
  Play,
  ArrowRight,
  ChevronRight,
  Shield,
  Brain,
  Layers,
  GitBranch,
  Building2,
  Factory,
  DollarSign,
  Plane,
  Heart,
  School,
  ShoppingCart,
  TrendingUp,
  Users,
  Zap,
  Target,
  Lock,
  Monitor,
  LineChart,
  CheckCircle2,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

export default function HomePage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <header className="fixed top-0 w-full bg-background/95 backdrop-blur-md border-b border-border z-50">
        <div className="container mx-auto px-4">
          <nav className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Play className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-foreground">SynteraIQ</span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-8">
              {/* Platform Dropdown */}
              <div className="relative">
                <button
                  onMouseEnter={() => setActiveDropdown("platform")}
                  onMouseLeave={() => setActiveDropdown(null)}
                  className="flex items-center space-x-1 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <span>Platform</span>
                  <ChevronRight className="w-4 h-4 rotate-90" />
                </button>
                {activeDropdown === "platform" && (
                  <div
                    onMouseEnter={() => setActiveDropdown("platform")}
                    onMouseLeave={() => setActiveDropdown(null)}
                    className="absolute top-full left-0 mt-2 w-64 bg-background border border-border rounded-lg shadow-lg p-4"
                  >
                    <Link href="#playbooks" className="block py-2 px-3 rounded hover:bg-muted transition-colors">
                      <div className="font-semibold text-sm text-foreground">Intelligent Playbooks</div>
                      <div className="text-xs text-muted-foreground">Reusable automation templates</div>
                    </Link>
                    <Link href="#architecture" className="block py-2 px-3 rounded hover:bg-muted transition-colors">
                      <div className="font-semibold text-sm text-foreground">Architecture</div>
                      <div className="text-xs text-muted-foreground">Enterprise-grade components</div>
                    </Link>
                    <Link href="#byop" className="block py-2 px-3 rounded hover:bg-muted transition-colors">
                      <div className="font-semibold text-sm text-foreground">BYOP</div>
                      <div className="text-xs text-muted-foreground">Bring Your Own Playbook</div>
                    </Link>
                  </div>
                )}
              </div>

              {/* Solutions Dropdown */}
              <div className="relative">
                <button
                  onMouseEnter={() => setActiveDropdown("solutions")}
                  onMouseLeave={() => setActiveDropdown(null)}
                  className="flex items-center space-x-1 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <span>Solutions</span>
                  <ChevronRight className="w-4 h-4 rotate-90" />
                </button>
                {activeDropdown === "solutions" && (
                  <div
                    onMouseEnter={() => setActiveDropdown("solutions")}
                    onMouseLeave={() => setActiveDropdown(null)}
                    className="absolute top-full left-0 mt-2 w-64 bg-background border border-border rounded-lg shadow-lg p-4"
                  >
                    <Link href="#engineering" className="block py-2 px-3 rounded hover:bg-muted transition-colors">
                      <div className="font-semibold text-sm text-foreground">Engineering</div>
                      <div className="text-xs text-muted-foreground">Equipment & quality control</div>
                    </Link>
                    <Link href="#finance" className="block py-2 px-3 rounded hover:bg-muted transition-colors">
                      <div className="font-semibold text-sm text-foreground">Finance</div>
                      <div className="text-xs text-muted-foreground">Invoice & expense automation</div>
                    </Link>
                    <Link href="#healthcare" className="block py-2 px-3 rounded hover:bg-muted transition-colors">
                      <div className="font-semibold text-sm text-foreground">Healthcare</div>
                      <div className="text-xs text-muted-foreground">Patient workflows & compliance</div>
                    </Link>
                    <Link href="#airports" className="block py-2 px-3 rounded hover:bg-muted transition-colors">
                      <div className="font-semibold text-sm text-foreground">Airports</div>
                      <div className="text-xs text-muted-foreground">Security & operations</div>
                    </Link>
                  </div>
                )}
              </div>

              <Link href="#customers" className="text-muted-foreground hover:text-foreground transition-colors">
                Customers
              </Link>
              <Link href="#resources" className="text-muted-foreground hover:text-foreground transition-colors">
                Resources
              </Link>
              <Link href="/contact" className="text-muted-foreground hover:text-foreground transition-colors">
                Contact
              </Link>
            </div>

            {/* Desktop CTA Buttons */}
            <div className="hidden lg:flex items-center space-x-4">
              <Link href={`${process.env.NEXT_PUBLIC_ADMIN_URL || "http://localhost:3000"}/auth/signin`}>
                <Button variant="ghost">Sign In</Button>
              </Link>
              <Link href="#demo">
                <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                  Schedule Demo
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </nav>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-background border-b border-border">
            <div className="container mx-auto px-4 py-4 space-y-4">
              <Link href="#platform" className="block text-muted-foreground hover:text-foreground">
                Platform
              </Link>
              <Link href="#solutions" className="block text-muted-foreground hover:text-foreground">
                Solutions
              </Link>
              <Link href="#customers" className="block text-muted-foreground hover:text-foreground">
                Customers
              </Link>
              <Link href="/contact" className="block text-muted-foreground hover:text-foreground">
                Contact
              </Link>
              <div className="pt-4 space-y-2 border-t border-border">
                <Link href="/auth/signin" className="block">
                  <Button variant="outline" className="w-full">Sign In</Button>
                </Link>
                <Link href="#demo" className="block">
                  <Button className="w-full bg-gradient-to-r from-blue-600 to-purple-600">
                    Schedule Demo
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="pt-16">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-950 dark:via-blue-950/20 dark:to-purple-950/20">
          <div className="absolute inset-0 bg-grid-slate-900/[0.03] dark:bg-grid-slate-100/[0.03]" />
          <div className="container mx-auto px-4 py-24 lg:py-32 relative">
            <div className="max-w-4xl mx-auto text-center">
              {/* Badge */}
              <div className="inline-flex items-center space-x-2 bg-blue-100 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 px-4 py-2 rounded-full text-sm font-semibold mb-6">
                <Play className="w-4 h-4" />
                <span>Intelligent Playbook Orchestration</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-4xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
                The AI-Powered Platform for
                <span className="block bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Enterprise Process Automation
                </span>
              </h1>

              {/* Subheadline */}
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8 leading-relaxed">
                Transform your operations with intelligent playbooks that automate, integrate, learn, and scale across every department and industry.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
                <Link href="#demo">
                  <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-lg px-8">
                    See It In Action
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
                <Link href="#playbooks">
                  <Button size="lg" variant="outline" className="text-lg px-8">
                    Explore Playbooks
                  </Button>
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="flex items-center justify-center space-x-8 text-muted-foreground">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span className="text-sm">Enterprise Ready</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Shield className="w-5 h-5 text-blue-600" />
                  <span className="text-sm">SOC 2 Compliant</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Lock className="w-5 h-5 text-purple-600" />
                  <span className="text-sm">End-to-End Encrypted</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Problem Section */}
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center mb-12">
              <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
                The Universal Enterprise Challenge
              </h2>
              <p className="text-lg text-muted-foreground">
                Organizations across all industries face similar operational bottlenecks
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
              <Card className="p-6 border-l-4 border-red-500 bg-red-50/50 dark:bg-red-950/20">
                <h3 className="text-xl font-bold text-foreground mb-3">Process Fragmentation</h3>
                <p className="text-muted-foreground">
                  Disconnected workflows across departments, with 40% of employee time consumed by manual coordination and repetitive tasks
                </p>
              </Card>

              <Card className="p-6 border-l-4 border-orange-500 bg-orange-50/50 dark:bg-orange-950/20">
                <h3 className="text-xl font-bold text-foreground mb-3">Knowledge Silos</h3>
                <p className="text-muted-foreground">
                  Critical information scattered across systems, documents, and teams - making decision-making slow and error-prone
                </p>
              </Card>

              <Card className="p-6 border-l-4 border-yellow-500 bg-yellow-50/50 dark:bg-yellow-950/20">
                <h3 className="text-xl font-bold text-foreground mb-3">Limited Adaptability</h3>
                <p className="text-muted-foreground">
                  Rigid systems that can't evolve with changing business needs, compliance requirements, or market conditions
                </p>
              </Card>

              <Card className="p-6 border-l-4 border-purple-500 bg-purple-50/50 dark:bg-purple-950/20">
                <h3 className="text-xl font-bold text-foreground mb-3">Compliance & Governance</h3>
                <p className="text-muted-foreground">
                  Ensuring audit trails, security, and regulatory compliance across complex multi-stakeholder processes
                </p>
              </Card>
            </div>
          </div>
        </section>

        {/* Solution - Playbook Concept */}
        <section id="playbooks" className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto">
              {/* Main Playbook Introduction */}
              <div className="text-center mb-12">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl mb-6">
                  <Play className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
                  Introducing Intelligent Playbooks
                </h2>
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                  Reusable, versioned, and customizable automation templates for any business process
                </p>
              </div>

              {/* Core Features Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                <Card className="p-6 border-2 border-blue-200 dark:border-blue-800 hover:shadow-lg transition-shadow">
                  <Layers className="w-10 h-10 text-blue-600 mb-4" />
                  <h4 className="font-bold text-lg mb-2">Composable Architecture</h4>
                  <p className="text-sm text-muted-foreground">
                    Forms • Workflows • Connectors • Triggers • Templates • Knowledge Base
                  </p>
                </Card>

                <Card className="p-6 border-2 border-green-200 dark:border-green-800 hover:shadow-lg transition-shadow">
                  <Shield className="w-10 h-10 text-green-600 mb-4" />
                  <h4 className="font-bold text-lg mb-2">Enterprise Security</h4>
                  <p className="text-sm text-muted-foreground">
                    Audited • Secured • Monitored • Compliant • Role-Based Access
                  </p>
                </Card>

                <Card className="p-6 border-2 border-purple-200 dark:border-purple-800 hover:shadow-lg transition-shadow">
                  <Brain className="w-10 h-10 text-purple-600 mb-4" />
                  <h4 className="font-bold text-lg mb-2">Continuous Learning</h4>
                  <p className="text-sm text-muted-foreground">
                    AI-powered optimization • Pattern recognition • Performance insights
                  </p>
                </Card>
              </div>

              {/* Key Message */}
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-8 rounded-xl text-white text-center">
                <p className="text-lg">
                  Each <span className="font-bold">Playbook</span> is{" "}
                  <span className="font-semibold">versioned, reusable, and customizable</span> - enabling rapid deployment across business units while maintaining governance and control
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Industry Playbooks */}
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
                Standard Playbooks for Every Industry
              </h2>
              <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
                Pre-built, customizable automation templates for immediate value
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
              {/* Engineering */}
              <Card className="p-6 hover:shadow-lg transition-shadow bg-blue-50/50 dark:bg-blue-950/20 border-2 border-blue-200 dark:border-blue-800">
                <Factory className="w-10 h-10 text-blue-600 mb-4" />
                <h4 className="font-bold text-lg mb-3">Engineering</h4>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Equipment maintenance</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Quality control</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Safety protocols</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Change management</span>
                  </li>
                </ul>
              </Card>

              {/* Finance */}
              <Card className="p-6 hover:shadow-lg transition-shadow bg-green-50/50 dark:bg-green-950/20 border-2 border-green-200 dark:border-green-800">
                <DollarSign className="w-10 h-10 text-green-600 mb-4" />
                <h4 className="font-bold text-lg mb-3">Finance</h4>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Invoice processing</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Expense approvals</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Budget tracking</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Audit compliance</span>
                  </li>
                </ul>
              </Card>

              {/* Airports */}
              <Card className="p-6 hover:shadow-lg transition-shadow bg-purple-50/50 dark:bg-purple-950/20 border-2 border-purple-200 dark:border-purple-800">
                <Plane className="w-10 h-10 text-purple-600 mb-4" />
                <h4 className="font-bold text-lg mb-3">Airports</h4>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Baggage reconciliation</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Security compliance</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Gate management</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Passenger flow</span>
                  </li>
                </ul>
              </Card>

              {/* Healthcare */}
              <Card className="p-6 hover:shadow-lg transition-shadow bg-red-50/50 dark:bg-red-950/20 border-2 border-red-200 dark:border-red-800">
                <Heart className="w-10 h-10 text-red-600 mb-4" />
                <h4 className="font-bold text-lg mb-3">Healthcare</h4>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Patient onboarding</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Clinical protocols</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Insurance claims</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Equipment tracking</span>
                  </li>
                </ul>
              </Card>

              {/* Education */}
              <Card className="p-6 hover:shadow-lg transition-shadow bg-orange-50/50 dark:bg-orange-950/20 border-2 border-orange-200 dark:border-orange-800">
                <School className="w-10 h-10 text-orange-600 mb-4" />
                <h4 className="font-bold text-lg mb-3">Education</h4>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Student enrollment</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Course management</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Faculty coordination</span>
                  </li>
                </ul>
              </Card>

              {/* Retail */}
              <Card className="p-6 hover:shadow-lg transition-shadow bg-indigo-50/50 dark:bg-indigo-950/20 border-2 border-indigo-200 dark:border-indigo-800">
                <ShoppingCart className="w-10 h-10 text-indigo-600 mb-4" />
                <h4 className="font-bold text-lg mb-3">Retail</h4>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Inventory management</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Order fulfillment</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Customer service</span>
                  </li>
                </ul>
              </Card>

              {/* Government */}
              <Card className="p-6 hover:shadow-lg transition-shadow bg-slate-50/50 dark:bg-slate-950/20 border-2 border-slate-200 dark:border-slate-800">
                <Building2 className="w-10 h-10 text-slate-600 mb-4" />
                <h4 className="font-bold text-lg mb-3">Government</h4>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Permit processing</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Citizen services</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Compliance tracking</span>
                  </li>
                </ul>
              </Card>

              {/* More Industries */}
              <Card className="p-6 hover:shadow-lg transition-shadow bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950/20 dark:to-gray-900/20 border-2 border-gray-300 dark:border-gray-700">
                <div className="flex items-center justify-center w-10 h-10 bg-gray-200 dark:bg-gray-800 rounded-lg mb-4">
                  <span className="text-xl font-bold text-gray-600 dark:text-gray-400">+</span>
                </div>
                <h4 className="font-bold text-lg mb-3">& Many More</h4>
                <p className="text-sm text-muted-foreground">
                  Custom playbooks for your specific industry needs
                </p>
              </Card>
            </div>

            <div className="text-center mt-8">
              <p className="text-muted-foreground">
                Each industry playbook is{" "}
                <span className="font-semibold text-foreground">pre-configured with best practices</span>, yet fully customizable to your specific needs
              </p>
            </div>
          </div>
        </section>

        {/* BYOP Section */}
        <section id="byop" className="py-20 bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50 dark:from-purple-950/20 dark:via-indigo-950/20 dark:to-blue-950/20">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto">
              <div className="text-center mb-12">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-2xl mb-6">
                  <GitBranch className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
                  BYOP - Bring Your Own Playbook
                </h2>
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                  Leverage existing code and workflows with our extensible plugin architecture
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Plugin Marketplace */}
                <div>
                  <h3 className="text-2xl font-bold text-foreground mb-6">Plugin Marketplace</h3>
                  <div className="space-y-4">
                    <Card className="p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                        <div>
                          <div className="font-semibold text-foreground">Discover & Install</div>
                          <p className="text-sm text-muted-foreground">
                            Browse community and verified plugins from our marketplace
                          </p>
                        </div>
                      </div>
                    </Card>

                    <Card className="p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        <div>
                          <div className="font-semibold text-foreground">GitHub Actions Model</div>
                          <p className="text-sm text-muted-foreground">
                            Familiar YAML-based configuration for easy adoption
                          </p>
                        </div>
                      </div>
                    </Card>

                    <Card className="p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                        <div>
                          <div className="font-semibold text-foreground">Custom Connectors</div>
                          <p className="text-sm text-muted-foreground">
                            Build connectors to your proprietary systems and APIs
                          </p>
                        </div>
                      </div>
                    </Card>
                  </div>
                </div>

                {/* Integration Options */}
                <div>
                  <h3 className="text-2xl font-bold text-foreground mb-6">Integration Options</h3>
                  <Card className="p-6 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
                    <h4 className="font-bold text-lg mb-4">Make Your Code Pluggable</h4>
                    <ul className="space-y-3">
                      <li className="flex items-start space-x-2">
                        <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                        <span className="text-sm">Wrap existing scripts and applications</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                        <span className="text-sm">API-first integration framework</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                        <span className="text-sm">Support for multiple languages (Python, JS, Java)</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                        <span className="text-sm">Container-based isolation for security</span>
                      </li>
                    </ul>
                  </Card>

                  <Card className="p-4 mt-4">
                    <h5 className="font-semibold text-foreground mb-2">Plugin Discovery & Registration</h5>
                    <p className="text-sm text-muted-foreground">
                      Automatic discovery of plugins with semantic search and AI-powered recommendations
                    </p>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Playbook Architecture */}
        <section id="architecture" className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
                Playbook Architecture
              </h2>
              <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
                Each playbook is composed of powerful, interconnected components
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto mb-12">
              {/* Forms */}
              <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/50 dark:to-blue-900/30">
                <div className="w-12 h-12 bg-white dark:bg-gray-900 rounded-lg flex items-center justify-center mb-4">
                  <svg className="w-7 h-7 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h4 className="font-bold text-lg mb-2">Forms</h4>
                <p className="text-sm text-muted-foreground">
                  Dynamic data collection with validation and conditional logic
                </p>
              </Card>

              {/* Workflows */}
              <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/50 dark:to-purple-900/30">
                <div className="w-12 h-12 bg-white dark:bg-gray-900 rounded-lg flex items-center justify-center mb-4">
                  <Zap className="w-7 h-7 text-purple-600" />
                </div>
                <h4 className="font-bold text-lg mb-2">Workflows</h4>
                <p className="text-sm text-muted-foreground">
                  Multi-step processes with branching and approval chains
                </p>
              </Card>

              {/* Connectors */}
              <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/50 dark:to-green-900/30">
                <div className="w-12 h-12 bg-white dark:bg-gray-900 rounded-lg flex items-center justify-center mb-4">
                  <GitBranch className="w-7 h-7 text-green-600" />
                </div>
                <h4 className="font-bold text-lg mb-2">Connectors</h4>
                <p className="text-sm text-muted-foreground">
                  Integrate with any system via APIs, databases, or files
                </p>
              </Card>

              {/* Triggers */}
              <Card className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950/50 dark:to-orange-900/30">
                <div className="w-12 h-12 bg-white dark:bg-gray-900 rounded-lg flex items-center justify-center mb-4">
                  <Target className="w-7 h-7 text-orange-600" />
                </div>
                <h4 className="font-bold text-lg mb-2">Triggers</h4>
                <p className="text-sm text-muted-foreground">
                  Event-based, scheduled, or manual activation options
                </p>
              </Card>

              {/* Templates */}
              <Card className="p-6 bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-950/50 dark:to-indigo-900/30">
                <div className="w-12 h-12 bg-white dark:bg-gray-900 rounded-lg flex items-center justify-center mb-4">
                  <Layers className="w-7 h-7 text-indigo-600" />
                </div>
                <h4 className="font-bold text-lg mb-2">Templates</h4>
                <p className="text-sm text-muted-foreground">
                  Reusable patterns for common business scenarios
                </p>
              </Card>

              {/* Knowledge Base */}
              <Card className="p-6 bg-gradient-to-br from-pink-50 to-pink-100 dark:from-pink-950/50 dark:to-pink-900/30">
                <div className="w-12 h-12 bg-white dark:bg-gray-900 rounded-lg flex items-center justify-center mb-4">
                  <svg className="w-7 h-7 text-pink-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <h4 className="font-bold text-lg mb-2">Knowledge Base</h4>
                <p className="text-sm text-muted-foreground">
                  Context and intelligence powering smart decisions
                </p>
              </Card>
            </div>

            {/* Security Bar */}
            <div className="bg-gradient-to-r from-slate-700 to-slate-800 dark:from-slate-800 dark:to-slate-900 p-6 rounded-xl text-white">
              <div className="flex flex-wrap justify-center gap-6 lg:gap-8">
                <div className="flex items-center space-x-2">
                  <Lock className="w-5 h-5 text-green-400" />
                  <span className="text-sm"><span className="font-bold">Audited:</span> Complete trail</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Shield className="w-5 h-5 text-blue-400" />
                  <span className="text-sm"><span className="font-bold">Secured:</span> Enterprise-grade</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Monitor className="w-5 h-5 text-purple-400" />
                  <span className="text-sm"><span className="font-bold">Monitored:</span> Real-time insights</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Brain className="w-5 h-5 text-orange-400" />
                  <span className="text-sm"><span className="font-bold">Learning:</span> AI optimization</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Business Benefits */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
                Measurable Impact Across Your Organization
              </h2>
              <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
                Transform operations across any industry with proven results
              </p>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto mb-12">
              <Card className="p-6 text-center bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                <div className="text-4xl font-bold mb-2">60%</div>
                <p className="text-blue-100">Time Saved on Manual Tasks</p>
              </Card>
              <Card className="p-6 text-center bg-gradient-to-br from-green-500 to-green-600 text-white">
                <div className="text-4xl font-bold mb-2">80%</div>
                <p className="text-green-100">Faster Response Times</p>
              </Card>
              <Card className="p-6 text-center bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                <div className="text-4xl font-bold mb-2">90%</div>
                <p className="text-purple-100">Reduction in Errors</p>
              </Card>
              <Card className="p-6 text-center bg-gradient-to-br from-orange-500 to-orange-600 text-white">
                <div className="text-4xl font-bold mb-2">100%</div>
                <p className="text-orange-100">Audit Compliance</p>
              </Card>
            </div>

            {/* Benefits Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              <Card className="p-6 hover:shadow-lg transition-shadow">
                <TrendingUp className="w-10 h-10 text-blue-600 mb-4" />
                <h4 className="font-bold text-lg mb-2">Operational Excellence</h4>
                <p className="text-muted-foreground text-sm">
                  Automate any business process with intelligent playbooks that adapt and learn
                </p>
              </Card>
              <Card className="p-6 hover:shadow-lg transition-shadow">
                <Shield className="w-10 h-10 text-green-600 mb-4" />
                <h4 className="font-bold text-lg mb-2">Enterprise Governance</h4>
                <p className="text-muted-foreground text-sm">
                  Complete audit trails, role-based access, and compliance across all playbooks
                </p>
              </Card>
              <Card className="p-6 hover:shadow-lg transition-shadow">
                <LineChart className="w-10 h-10 text-purple-600 mb-4" />
                <h4 className="font-bold text-lg mb-2">Continuous Intelligence</h4>
                <p className="text-muted-foreground text-sm">
                  AI-powered insights that improve playbook performance over time
                </p>
              </Card>
            </div>
          </div>
        </section>

        {/* Customer Success */}
        <section id="customers" className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
                Trusted by Industry Leaders
              </h2>
              <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
                See how leading organizations are transforming their operations with SynteraIQ
              </p>
            </div>

            {/* Customer Logos */}
            <div className="flex flex-wrap justify-center items-center gap-8 mb-12 opacity-60">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="w-32 h-12 bg-muted rounded flex items-center justify-center">
                  <span className="text-muted-foreground text-sm">Customer {i}</span>
                </div>
              ))}
            </div>

            {/* Success Stories */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              <Card className="p-6">
                <div className="mb-4">
                  <div className="text-3xl font-bold text-blue-600">3x</div>
                  <p className="text-sm text-muted-foreground">Faster Processing</p>
                </div>
                <p className="text-sm italic mb-3">
                  "SynteraIQ reduced our invoice processing time from days to hours while improving accuracy."
                </p>
                <div className="text-xs text-muted-foreground">
                  <p className="font-semibold">Fortune 500 Manufacturing</p>
                  <p>CFO</p>
                </div>
              </Card>

              <Card className="p-6">
                <div className="mb-4">
                  <div className="text-3xl font-bold text-green-600">$2.5M</div>
                  <p className="text-sm text-muted-foreground">Annual Savings</p>
                </div>
                <p className="text-sm italic mb-3">
                  "The playbook architecture allowed us to standardize operations across 50+ locations."
                </p>
                <div className="text-xs text-muted-foreground">
                  <p className="font-semibold">Global Healthcare Provider</p>
                  <p>COO</p>
                </div>
              </Card>

              <Card className="p-6">
                <div className="mb-4">
                  <div className="text-3xl font-bold text-purple-600">99.9%</div>
                  <p className="text-sm text-muted-foreground">Compliance Rate</p>
                </div>
                <p className="text-sm italic mb-3">
                  "Complete audit trails and automated compliance checks have transformed our operations."
                </p>
                <div className="text-xs text-muted-foreground">
                  <p className="font-semibold">International Airport</p>
                  <p>Head of Operations</p>
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section id="demo" className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="text-3xl lg:text-4xl font-bold mb-6">
                Ready to Transform Your Operations?
              </h2>
              <p className="text-xl mb-8 text-blue-100">
                Join industry leaders who are orchestrating with intelligent playbooks
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
                <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100 text-lg px-8">
                  Schedule a Demo
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 text-lg px-8">
                  Explore Playbooks
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
                <div className="text-center">
                  <Users className="w-10 h-10 mx-auto mb-3 text-blue-200" />
                  <p className="font-semibold">Expert Support</p>
                  <p className="text-sm text-blue-100">Dedicated implementation team</p>
                </div>
                <div className="text-center">
                  <Zap className="w-10 h-10 mx-auto mb-3 text-blue-200" />
                  <p className="font-semibold">Quick Start</p>
                  <p className="text-sm text-blue-100">Deploy playbooks in weeks</p>
                </div>
                <div className="text-center">
                  <TrendingUp className="w-10 h-10 mx-auto mb-3 text-blue-200" />
                  <p className="font-semibold">Proven ROI</p>
                  <p className="text-sm text-blue-100">See results in 90 days</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-8">
            {/* Logo & Description */}
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <Play className="w-4 h-4 text-white" />
                </div>
                <span className="text-lg font-bold">SynteraIQ</span>
              </div>
              <p className="text-sm text-gray-400">
                Intelligent Playbook Orchestration for Enterprise Operations
              </p>
            </div>

            {/* Product */}
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="#playbooks" className="hover:text-white transition-colors">Playbooks</Link></li>
                <li><Link href="#architecture" className="hover:text-white transition-colors">Architecture</Link></li>
                <li><Link href="#byop" className="hover:text-white transition-colors">BYOP</Link></li>
                <li><Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link></li>
              </ul>
            </div>

            {/* Solutions */}
            <div>
              <h4 className="font-semibold mb-4">Solutions</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="#engineering" className="hover:text-white transition-colors">Engineering</Link></li>
                <li><Link href="#finance" className="hover:text-white transition-colors">Finance</Link></li>
                <li><Link href="#healthcare" className="hover:text-white transition-colors">Healthcare</Link></li>
                <li><Link href="#government" className="hover:text-white transition-colors">Government</Link></li>
              </ul>
            </div>

            {/* Resources */}
            <div>
              <h4 className="font-semibold mb-4">Resources</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/docs" className="hover:text-white transition-colors">Documentation</Link></li>
                <li><Link href="/blog" className="hover:text-white transition-colors">Blog</Link></li>
                <li><Link href="/case-studies" className="hover:text-white transition-colors">Case Studies</Link></li>
                <li><Link href="/support" className="hover:text-white transition-colors">Support</Link></li>
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/about" className="hover:text-white transition-colors">About</Link></li>
                <li><Link href="/careers" className="hover:text-white transition-colors">Careers</Link></li>
                <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
                <li><Link href="/partners" className="hover:text-white transition-colors">Partners</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-sm text-gray-400 mb-4 md:mb-0">
              © 2024 SynteraIQ. All rights reserved.
            </p>
            <div className="flex space-x-6 text-sm text-gray-400">
              <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
              <Link href="/security" className="hover:text-white transition-colors">Security</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}