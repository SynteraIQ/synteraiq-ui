'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Zap, Shield, Brain, Wrench, LineChart, Box, Users, Target, TrendingUp, Play, Layers, GitBranch, Building2, Plane, DollarSign, Factory, Heart, School, ShoppingCart, Lock, Monitor } from 'lucide-react';

const PitchDeck = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    // Slide 1: Title
    {
      title: "SynteraIQ",
      subtitle: "AI-Powered Business Process Automation Platform",
      content: (
        <div className="flex flex-col items-center justify-center h-full space-y-8">
          <div className="text-center">
            <div className="inline-block p-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl mb-6">
              <Play className="w-20 h-20 text-white" />
            </div>
            <h1 className="text-6xl font-bold text-foreground mb-4">SynteraIQ</h1>
            <p className="text-3xl text-muted-foreground mb-3">Intelligent Playbook Orchestration for Enterprise Operations</p>
            <p className="text-xl text-muted-foreground">Automate • Integrate • Learn • Scale</p>
          </div>
        </div>
      )
    },

    // Slide 2: Problem
    {
      title: "The Universal Enterprise Challenge",
      subtitle: "Organizations across all industries face similar operational bottlenecks",
      content: (
        <div className="grid grid-cols-2 gap-8 h-full">
          <div className="space-y-6">
            <div className="bg-red-50 dark:bg-red-950/20 p-6 rounded-xl border-l-4 border-red-500">
              <h3 className="text-xl font-bold text-foreground mb-3">Process Fragmentation</h3>
              <p className="text-muted-foreground">Disconnected workflows across departments, with 40% of employee time consumed by manual coordination and repetitive tasks</p>
            </div>
            <div className="bg-orange-50 dark:bg-orange-950/20 p-6 rounded-xl border-l-4 border-orange-500">
              <h3 className="text-xl font-bold text-foreground mb-3">Knowledge Silos</h3>
              <p className="text-muted-foreground">Critical information scattered across systems, documents, and teams - making decision-making slow and error-prone</p>
            </div>
          </div>
          <div className="space-y-6">
            <div className="bg-yellow-50 dark:bg-yellow-950/20 p-6 rounded-xl border-l-4 border-yellow-500">
              <h3 className="text-xl font-bold text-foreground mb-3">Limited Adaptability</h3>
              <p className="text-muted-foreground">Rigid systems that can't evolve with changing business needs, compliance requirements, or market conditions</p>
            </div>
            <div className="bg-red-50 dark:bg-red-950/20 p-6 rounded-xl border-l-4 border-red-500">
              <h3 className="text-xl font-bold text-foreground mb-3">Compliance & Governance</h3>
              <p className="text-muted-foreground">Ensuring audit trails, security, and regulatory compliance across complex multi-stakeholder processes</p>
            </div>
          </div>
        </div>
      )
    },

    // Slide 3: Solution - Playbook Concept
    {
      title: "Introducing Intelligent Playbooks",
      subtitle: "The building blocks of enterprise automation",
      content: (
        <div className="flex flex-col justify-center h-full space-y-6">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 rounded-xl text-white text-center">
            <Play className="w-16 h-16 mx-auto mb-3" />
            <h3 className="text-3xl font-bold mb-2">Playbook-Driven Orchestration</h3>
            <p className="text-xl text-blue-100">Reusable, versioned, and customizable automation templates for any business process</p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-background p-5 rounded-xl border-2 border-blue-200 dark:border-blue-800">
              <Layers className="w-10 h-10 text-blue-600 mb-3" />
              <h4 className="font-bold text-lg mb-2">Composable Architecture</h4>
              <p className="text-sm text-muted-foreground">Forms • Workflows • Connectors • Triggers • Templates • Knowledge Base</p>
            </div>
            <div className="bg-background p-5 rounded-xl border-2 border-green-200 dark:border-green-800">
              <Shield className="w-10 h-10 text-green-600 mb-3" />
              <h4 className="font-bold text-lg mb-2">Enterprise Security</h4>
              <p className="text-sm text-muted-foreground">Audited • Secured • Monitored • Compliant • Role-Based Access</p>
            </div>
            <div className="bg-background p-5 rounded-xl border-2 border-purple-200 dark:border-purple-800">
              <Brain className="w-10 h-10 text-purple-600 mb-3" />
              <h4 className="font-bold text-lg mb-2">Continuous Learning</h4>
              <p className="text-sm text-muted-foreground">AI-powered optimization • Pattern recognition • Performance insights</p>
            </div>
          </div>

          <div className="bg-muted/50 p-6 rounded-xl">
            <p className="text-lg text-center text-muted-foreground">
              Each <span className="font-bold text-foreground">Playbook</span> is <span className="font-semibold">versioned, reusable, and customizable</span> - enabling rapid deployment across business units while maintaining governance and control
            </p>
          </div>
        </div>
      )
    },

    // Slide 4: Standard Playbooks by Industry
    {
      title: "Standard Playbooks for Every Industry",
      subtitle: "Pre-built, customizable automation templates for immediate value",
      content: (
        <div className="flex flex-col justify-center h-full space-y-6">
          <div className="grid grid-cols-4 gap-4">
            {/* Engineering */}
            <div className="bg-blue-50 dark:bg-blue-950/20 p-5 rounded-xl border-2 border-blue-200 dark:border-blue-800">
              <Factory className="w-10 h-10 text-blue-600 mb-3" />
              <h4 className="font-bold text-base mb-2">Engineering</h4>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Equipment maintenance</li>
                <li>• Quality control</li>
                <li>• Safety protocols</li>
                <li>• Change management</li>
              </ul>
            </div>

            {/* Finance */}
            <div className="bg-green-50 dark:bg-green-950/20 p-5 rounded-xl border-2 border-green-200 dark:border-green-800">
              <DollarSign className="w-10 h-10 text-green-600 mb-3" />
              <h4 className="font-bold text-base mb-2">Finance</h4>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Invoice processing</li>
                <li>• Expense approvals</li>
                <li>• Budget tracking</li>
                <li>• Audit compliance</li>
              </ul>
            </div>

            {/* Airports */}
            <div className="bg-purple-50 dark:bg-purple-950/20 p-5 rounded-xl border-2 border-purple-200 dark:border-purple-800">
              <Plane className="w-10 h-10 text-purple-600 mb-3" />
              <h4 className="font-bold text-base mb-2">Airports</h4>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Baggage reconciliation</li>
                <li>• Security compliance</li>
                <li>• Gate management</li>
                <li>• Passenger flow</li>
              </ul>
            </div>

            {/* Healthcare */}
            <div className="bg-red-50 dark:bg-red-950/20 p-5 rounded-xl border-2 border-red-200 dark:border-red-800">
              <Heart className="w-10 h-10 text-red-600 mb-3" />
              <h4 className="font-bold text-base mb-2">Healthcare</h4>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Patient onboarding</li>
                <li>• Clinical protocols</li>
                <li>• Insurance claims</li>
                <li>• Equipment tracking</li>
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {/* Education */}
            <div className="bg-orange-50 dark:bg-orange-950/20 p-5 rounded-xl border-2 border-orange-200 dark:border-orange-800">
              <School className="w-10 h-10 text-orange-600 mb-3" />
              <h4 className="font-bold text-base mb-2">Education</h4>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Student enrollment</li>
                <li>• Course management</li>
                <li>• Faculty coordination</li>
              </ul>
            </div>

            {/* Retail */}
            <div className="bg-indigo-50 dark:bg-indigo-950/20 p-5 rounded-xl border-2 border-indigo-200 dark:border-indigo-800">
              <ShoppingCart className="w-10 h-10 text-indigo-600 mb-3" />
              <h4 className="font-bold text-base mb-2">Retail</h4>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Inventory management</li>
                <li>• Order fulfillment</li>
                <li>• Customer service</li>
              </ul>
            </div>

            {/* Government */}
            <div className="bg-slate-50 dark:bg-slate-950/20 p-5 rounded-xl border-2 border-slate-200 dark:border-slate-800">
              <Building2 className="w-10 h-10 text-slate-600 mb-3" />
              <h4 className="font-bold text-base mb-2">Government</h4>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Permit processing</li>
                <li>• Citizen services</li>
                <li>• Compliance tracking</li>
              </ul>
            </div>
          </div>

          <div className="bg-gradient-to-r from-gray-700 to-gray-800 p-6 rounded-xl text-white text-center">
            <p className="text-lg">Each industry playbook is <span className="font-bold">pre-configured with best practices</span>, yet fully customizable to your specific needs</p>
          </div>
        </div>
      )
    },

    // Slide 5: BYOP - Bring Your Own Playbook
    {
      title: "BYOP - Bring Your Own Playbook",
      subtitle: "Extensible plugin architecture for maximum flexibility",
      content: (
        <div className="flex flex-col justify-center h-full space-y-6">
          <div className="bg-gradient-to-br from-purple-500 to-indigo-600 p-6 rounded-xl text-white text-center">
            <GitBranch className="w-16 h-16 mx-auto mb-3" />
            <h3 className="text-3xl font-bold mb-2">Bring Your Own Playbook</h3>
            <p className="text-xl text-purple-100">Leverage existing code and workflows with our extensible plugin architecture</p>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="text-xl font-bold text-foreground">Plugin Marketplace</h4>

              <div className="bg-background p-4 rounded-lg border border-border">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="font-semibold text-sm">Discover & Install</span>
                </div>
                <p className="text-xs text-muted-foreground">Browse community and verified plugins from our marketplace</p>
              </div>

              <div className="bg-background p-4 rounded-lg border border-border">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="font-semibold text-sm">GitHub Actions Model</span>
                </div>
                <p className="text-xs text-muted-foreground">Familiar YAML-based configuration for easy adoption</p>
              </div>

              <div className="bg-background p-4 rounded-lg border border-border">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  <span className="font-semibold text-sm">Custom Connectors</span>
                </div>
                <p className="text-xs text-muted-foreground">Build connectors to your proprietary systems and APIs</p>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-xl font-bold text-foreground">Integration Options</h4>

              <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-6 rounded-xl">
                <h5 className="font-bold text-base mb-3">Make Your Code Pluggable</h5>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start space-x-2">
                    <span className="text-green-600">✓</span>
                    <span>Wrap existing scripts and applications</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="text-green-600">✓</span>
                    <span>API-first integration framework</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="text-green-600">✓</span>
                    <span>Support for multiple languages (Python, JS, Java)</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="text-green-600">✓</span>
                    <span>Container-based isolation for security</span>
                  </li>
                </ul>
              </div>

              <div className="bg-muted/50 p-4 rounded-lg">
                <p className="text-sm font-semibold mb-2">Plugin Discovery & Registration</p>
                <p className="text-xs text-muted-foreground">Automatic discovery of plugins with semantic search and AI-powered recommendations</p>
              </div>
            </div>
          </div>
        </div>
      )
    },

    // Slide 6: Business Units & Playbook Orchestration
    {
      title: "Business Unit Orchestration",
      subtitle: "Deploy playbooks across departments with centralized governance",
      content: (
        <div className="flex flex-col justify-center h-full space-y-6">
          <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-6 rounded-xl text-white text-center mb-4">
            <Building2 className="w-14 h-14 mx-auto mb-3" />
            <h3 className="text-2xl font-bold mb-2">Business Unit Management</h3>
            <p className="text-lg text-indigo-100">Deploy and manage playbooks across your entire organization</p>
          </div>

          <div className="grid grid-cols-3 gap-5">
            <div className="bg-background p-5 rounded-xl border-2 border-indigo-200 dark:border-indigo-800">
              <h4 className="font-bold text-base mb-3 text-foreground">Department-Specific Playbooks</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Building2 className="w-4 h-4 text-indigo-600" />
                  <span className="text-sm">HR Operations</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Building2 className="w-4 h-4 text-indigo-600" />
                  <span className="text-sm">Sales & Marketing</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Building2 className="w-4 h-4 text-indigo-600" />
                  <span className="text-sm">IT Services</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Building2 className="w-4 h-4 text-indigo-600" />
                  <span className="text-sm">Operations</span>
                </div>
              </div>
            </div>

            <div className="bg-background p-5 rounded-xl border-2 border-purple-200 dark:border-purple-800">
              <h4 className="font-bold text-base mb-3 text-foreground">Cross-Functional Coordination</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Share playbooks between units</li>
                <li>• Standardize common processes</li>
                <li>• Enable collaboration workflows</li>
                <li>• Maintain unit autonomy</li>
              </ul>
            </div>

            <div className="bg-background p-5 rounded-xl border-2 border-blue-200 dark:border-blue-800">
              <h4 className="font-bold text-base mb-3 text-foreground">Centralized Governance</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Role-based permissions</li>
                <li>• Playbook approval flows</li>
                <li>• Version control & rollback</li>
                <li>• Compliance monitoring</li>
              </ul>
            </div>
          </div>

          <div className="bg-muted/50 p-6 rounded-xl">
            <h4 className="font-bold text-lg mb-3 text-center">Playbook Lifecycle Management</h4>
            <div className="flex justify-center space-x-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-2xl font-bold text-blue-600">1</span>
                </div>
                <p className="text-sm font-semibold">Create</p>
                <p className="text-xs text-muted-foreground">Build or import</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/50 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-2xl font-bold text-purple-600">2</span>
                </div>
                <p className="text-sm font-semibold">Deploy</p>
                <p className="text-xs text-muted-foreground">Assign to BUs</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900/50 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-2xl font-bold text-green-600">3</span>
                </div>
                <p className="text-sm font-semibold">Monitor</p>
                <p className="text-xs text-muted-foreground">Track & optimize</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/50 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-2xl font-bold text-orange-600">4</span>
                </div>
                <p className="text-sm font-semibold">Learn</p>
                <p className="text-xs text-muted-foreground">AI insights</p>
              </div>
            </div>
          </div>
        </div>
      )
    },

    // Slide 7: Playbook Architecture
    {
      title: "Playbook Architecture",
      subtitle: "Comprehensive components for enterprise-grade automation",
      content: (
        <div className="flex flex-col justify-center h-full space-y-6">
          <div className="text-center mb-4">
            <h3 className="text-2xl font-bold text-foreground mb-2">What Makes a Playbook?</h3>
            <p className="text-muted-foreground">Each playbook is composed of powerful, interconnected components</p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {/* Forms */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/50 dark:to-blue-900/30 p-5 rounded-xl">
              <div className="bg-white dark:bg-gray-900 p-3 rounded-lg mb-3 w-fit">
                <svg className="w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h4 className="font-bold text-base mb-2">Forms</h4>
              <p className="text-sm text-muted-foreground">Dynamic data collection with validation and conditional logic</p>
            </div>

            {/* Workflows */}
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/50 dark:to-purple-900/30 p-5 rounded-xl">
              <div className="bg-white dark:bg-gray-900 p-3 rounded-lg mb-3 w-fit">
                <Zap className="w-8 h-8 text-purple-600" />
              </div>
              <h4 className="font-bold text-base mb-2">Workflows</h4>
              <p className="text-sm text-muted-foreground">Multi-step processes with branching and approval chains</p>
            </div>

            {/* Connectors */}
            <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/50 dark:to-green-900/30 p-5 rounded-xl">
              <div className="bg-white dark:bg-gray-900 p-3 rounded-lg mb-3 w-fit">
                <GitBranch className="w-8 h-8 text-green-600" />
              </div>
              <h4 className="font-bold text-base mb-2">Connectors</h4>
              <p className="text-sm text-muted-foreground">Integrate with any system via APIs, databases, or files</p>
            </div>

            {/* Triggers */}
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950/50 dark:to-orange-900/30 p-5 rounded-xl">
              <div className="bg-white dark:bg-gray-900 p-3 rounded-lg mb-3 w-fit">
                <Target className="w-8 h-8 text-orange-600" />
              </div>
              <h4 className="font-bold text-base mb-2">Triggers</h4>
              <p className="text-sm text-muted-foreground">Event-based, scheduled, or manual activation options</p>
            </div>

            {/* Templates */}
            <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-950/50 dark:to-indigo-900/30 p-5 rounded-xl">
              <div className="bg-white dark:bg-gray-900 p-3 rounded-lg mb-3 w-fit">
                <Layers className="w-8 h-8 text-indigo-600" />
              </div>
              <h4 className="font-bold text-base mb-2">Templates</h4>
              <p className="text-sm text-muted-foreground">Reusable patterns for common business scenarios</p>
            </div>

            {/* Knowledge Base */}
            <div className="bg-gradient-to-br from-pink-50 to-pink-100 dark:from-pink-950/50 dark:to-pink-900/30 p-5 rounded-xl">
              <div className="bg-white dark:bg-gray-900 p-3 rounded-lg mb-3 w-fit">
                <Box className="w-8 h-8 text-pink-600" />
              </div>
              <h4 className="font-bold text-base mb-2">Knowledge Base</h4>
              <p className="text-sm text-muted-foreground">Context and intelligence powering smart decisions</p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-slate-700 to-slate-800 p-5 rounded-xl text-white">
            <div className="flex justify-center space-x-8">
              <div className="flex items-center space-x-2">
                <Lock className="w-5 h-5 text-green-300" />
                <span className="text-sm"><span className="font-bold">Audited:</span> Complete trail</span>
              </div>
              <div className="flex items-center space-x-2">
                <Shield className="w-5 h-5 text-blue-300" />
                <span className="text-sm"><span className="font-bold">Secured:</span> Enterprise-grade</span>
              </div>
              <div className="flex items-center space-x-2">
                <Monitor className="w-5 h-5 text-purple-300" />
                <span className="text-sm"><span className="font-bold">Monitored:</span> Real-time insights</span>
              </div>
              <div className="flex items-center space-x-2">
                <Brain className="w-5 h-5 text-orange-300" />
                <span className="text-sm"><span className="font-bold">Learning:</span> AI optimization</span>
              </div>
            </div>
          </div>
        </div>
      )
    },

    // Slide 8: Real-World Use Cases
    {
      title: "Real-World Playbook Examples",
      subtitle: "Proven automation patterns across industries",
      content: (
        <div className="flex flex-col justify-center h-full space-y-5">
          <h3 className="text-2xl font-bold text-center text-foreground mb-2">Playbooks in Action</h3>

          <div className="grid grid-cols-2 gap-6">
            {/* Engineering Example */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/30 dark:to-blue-900/20 p-5 rounded-xl">
              <div className="flex items-center space-x-3 mb-3">
                <Factory className="w-8 h-8 text-blue-600" />
                <h4 className="font-bold text-lg">Engineering: Equipment Maintenance</h4>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center space-x-2">
                  <span className="text-blue-600 font-bold">1.</span>
                  <span className="text-muted-foreground">Trigger: Scheduled maintenance alert</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-blue-600 font-bold">2.</span>
                  <span className="text-muted-foreground">Form: Pre-maintenance checklist</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-blue-600 font-bold">3.</span>
                  <span className="text-muted-foreground">Workflow: Assign technician → Execute → Verify</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-blue-600 font-bold">4.</span>
                  <span className="text-muted-foreground">Knowledge: Access equipment manuals & history</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-blue-600 font-bold">5.</span>
                  <span className="text-muted-foreground">Result: Auto-update CMMS, generate report</span>
                </div>
              </div>
            </div>

            {/* Finance Example */}
            <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/30 dark:to-green-900/20 p-5 rounded-xl">
              <div className="flex items-center space-x-3 mb-3">
                <DollarSign className="w-8 h-8 text-green-600" />
                <h4 className="font-bold text-lg">Finance: Invoice Processing</h4>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center space-x-2">
                  <span className="text-green-600 font-bold">1.</span>
                  <span className="text-muted-foreground">Trigger: Invoice received via email/portal</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-green-600 font-bold">2.</span>
                  <span className="text-muted-foreground">AI: Extract data, validate against PO</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-green-600 font-bold">3.</span>
                  <span className="text-muted-foreground">Workflow: Route for approval based on amount</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-green-600 font-bold">4.</span>
                  <span className="text-muted-foreground">Connector: Update ERP, schedule payment</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-green-600 font-bold">5.</span>
                  <span className="text-muted-foreground">Result: Audit trail, vendor notification</span>
                </div>
              </div>
            </div>

            {/* Airport Example */}
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/30 dark:to-purple-900/20 p-5 rounded-xl">
              <div className="flex items-center space-x-3 mb-3">
                <Plane className="w-8 h-8 text-purple-600" />
                <h4 className="font-bold text-lg">Airport: Security Incident Response</h4>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center space-x-2">
                  <span className="text-purple-600 font-bold">1.</span>
                  <span className="text-muted-foreground">Trigger: Security alert from screening</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-purple-600 font-bold">2.</span>
                  <span className="text-muted-foreground">Form: Incident details capture</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-purple-600 font-bold">3.</span>
                  <span className="text-muted-foreground">Workflow: Notify security → Escalate if needed</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-purple-600 font-bold">4.</span>
                  <span className="text-muted-foreground">Knowledge: Access protocols & procedures</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-purple-600 font-bold">5.</span>
                  <span className="text-muted-foreground">Result: Compliance report, stakeholder alerts</span>
                </div>
              </div>
            </div>

            {/* Healthcare Example */}
            <div className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950/30 dark:to-red-900/20 p-5 rounded-xl">
              <div className="flex items-center space-x-3 mb-3">
                <Heart className="w-8 h-8 text-red-600" />
                <h4 className="font-bold text-lg">Healthcare: Patient Admission</h4>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center space-x-2">
                  <span className="text-red-600 font-bold">1.</span>
                  <span className="text-muted-foreground">Trigger: Patient arrival at facility</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-red-600 font-bold">2.</span>
                  <span className="text-muted-foreground">Form: Registration & medical history</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-red-600 font-bold">3.</span>
                  <span className="text-muted-foreground">Workflow: Insurance verification → Room assignment</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-red-600 font-bold">4.</span>
                  <span className="text-muted-foreground">Connector: Update EMR, notify care team</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-red-600 font-bold">5.</span>
                  <span className="text-muted-foreground">Result: Seamless admission, reduced wait time</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-muted/50 p-4 rounded-xl text-center">
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">Every playbook is versioned and customizable</span> - Start with templates, adapt to your specific needs
            </p>
          </div>
        </div>
      )
    },

    // Slide 9: Benefits
    {
      title: "Measurable Impact",
      subtitle: "Transform operations across any industry",
      content: (
        <div className="flex flex-col justify-center h-full space-y-8">
          <div className="grid grid-cols-4 gap-6">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-xl text-white text-center">
              <div className="text-5xl font-bold mb-2">60%</div>
              <p className="text-blue-100">Time Saved on Manual Tasks</p>
            </div>
            <div className="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-xl text-white text-center">
              <div className="text-5xl font-bold mb-2">80%</div>
              <p className="text-green-100">Faster Response Times</p>
            </div>
            <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 rounded-xl text-white text-center">
              <div className="text-5xl font-bold mb-2">90%</div>
              <p className="text-purple-100">Reduction in Errors</p>
            </div>
            <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-6 rounded-xl text-white text-center">
              <div className="text-5xl font-bold mb-2">100%</div>
              <p className="text-orange-100">Audit Compliance</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6">
            <div className="bg-background p-6 rounded-xl shadow-lg">
              <TrendingUp className="w-10 h-10 text-blue-600 mb-3" />
              <h4 className="font-bold text-lg mb-2 text-foreground">Operational Excellence</h4>
              <p className="text-muted-foreground">Automate any business process with intelligent playbooks that adapt and learn</p>
            </div>
            <div className="bg-background p-6 rounded-xl shadow-lg">
              <Shield className="w-10 h-10 text-green-600 mb-3" />
              <h4 className="font-bold text-lg mb-2 text-foreground">Enterprise Governance</h4>
              <p className="text-muted-foreground">Complete audit trails, role-based access, and compliance across all playbooks</p>
            </div>
            <div className="bg-background p-6 rounded-xl shadow-lg">
              <LineChart className="w-10 h-10 text-purple-600 mb-3" />
              <h4 className="font-bold text-lg mb-2 text-foreground">Continuous Intelligence</h4>
              <p className="text-muted-foreground">AI-powered insights that improve playbook performance over time</p>
            </div>
          </div>
        </div>
      )
    },

    // Slide 10: Why SynteraIQ
    {
      title: "Why SynteraIQ?",
      subtitle: "The intelligent choice for enterprise automation",
      content: (
        <div className="flex flex-col justify-center h-full space-y-6">
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="bg-blue-50 dark:bg-blue-950/20 p-6 rounded-xl border-l-4 border-blue-500">
                <h4 className="font-bold text-lg mb-2 text-foreground">Industry-Agnostic Platform</h4>
                <p className="text-muted-foreground">Pre-built playbooks for every industry with the flexibility to create custom solutions</p>
              </div>
              <div className="bg-purple-50 dark:bg-purple-950/20 p-6 rounded-xl border-l-4 border-purple-500">
                <h4 className="font-bold text-lg mb-2 text-foreground">Playbook-First Architecture</h4>
                <p className="text-muted-foreground">Reusable, versioned templates that capture and scale your best practices</p>
              </div>
              <div className="bg-green-50 dark:bg-green-950/20 p-6 rounded-xl border-l-4 border-green-500">
                <h4 className="font-bold text-lg mb-2 text-foreground">Enterprise-Grade Security</h4>
                <p className="text-muted-foreground">Every playbook is audited, secured, monitored with built-in compliance</p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="bg-orange-50 dark:bg-orange-950/20 p-6 rounded-xl border-l-4 border-orange-500">
                <h4 className="font-bold text-lg mb-2 text-foreground">BYOP Flexibility</h4>
                <p className="text-muted-foreground">Bring your own playbook and workflows with our extensible plugin architecture</p>
              </div>
              <div className="bg-indigo-50 dark:bg-indigo-950/20 p-6 rounded-xl border-l-4 border-indigo-500">
                <h4 className="font-bold text-lg mb-2 text-foreground">AI-Powered Intelligence</h4>
                <p className="text-muted-foreground">Continuous learning ensures your playbooks get smarter over time</p>
              </div>
              <div className="bg-pink-50 dark:bg-pink-950/20 p-6 rounded-xl border-l-4 border-pink-500">
                <h4 className="font-bold text-lg mb-2 text-foreground">Business Unit Ready</h4>
                <p className="text-muted-foreground">Deploy playbooks across departments with centralized governance</p>
              </div>
            </div>
          </div>
        </div>
      )
    },

    // Slide 11: Call to Action
    {
      title: "Ready to Transform Your Operations?",
      subtitle: "Join industry leaders who are orchestrating with intelligent playbooks",
      content: (
        <div className="flex flex-col items-center justify-center h-full space-y-8">
          <div className="text-center max-w-3xl">
            <div className="inline-block p-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl mb-6">
              <Zap className="w-16 h-16 text-white" />
            </div>
            <h3 className="text-4xl font-bold text-foreground mb-6">Start Building Intelligent Playbooks Today</h3>
            <p className="text-xl text-muted-foreground mb-8">
              See how SynteraIQ can automate 60% of manual work and transform your operations with AI-powered playbook orchestration
            </p>
            <div className="flex justify-center space-x-6">
              <div className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-lg font-bold text-lg cursor-pointer transition">
                Schedule a Demo
              </div>
              <div className="bg-background border-2 border-blue-600 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/20 px-8 py-4 rounded-lg font-bold text-lg cursor-pointer transition">
                Explore Playbooks
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-8 w-full max-w-4xl mt-12">
            <div className="text-center">
              <Users className="w-12 h-12 text-blue-600 mx-auto mb-3" />
              <p className="font-semibold text-foreground">Expert Support</p>
              <p className="text-sm text-muted-foreground">Dedicated implementation team</p>
            </div>
            <div className="text-center">
              <Zap className="w-12 h-12 text-purple-600 mx-auto mb-3" />
              <p className="font-semibold text-foreground">Quick Start</p>
              <p className="text-sm text-muted-foreground">Deploy playbooks in weeks</p>
            </div>
            <div className="text-center">
              <TrendingUp className="w-12 h-12 text-green-600 mx-auto mb-3" />
              <p className="font-semibold text-foreground">Proven ROI</p>
              <p className="text-sm text-muted-foreground">See results in 90 days</p>
            </div>
          </div>
        </div>
      )
    }
  ];

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-muted/30 to-muted/50 flex flex-col">
      {/* Main Content */}
      <div className="flex-1 px-12 pt-20 pb-12 overflow-y-auto">
        <div className="bg-background rounded-2xl shadow-2xl min-h-full p-12 flex flex-col">
          {/* Header */}
          <div className="mb-8">
            <h2 className="text-4xl font-bold text-foreground mb-2">{slides[currentSlide].title}</h2>
            <p className="text-xl text-muted-foreground">{slides[currentSlide].subtitle}</p>
          </div>

          {/* Content */}
          <div className="flex-1">
            {slides[currentSlide].content}
          </div>
        </div>
      </div>

      {/* Navigation - Fixed at bottom */}
      <div className="flex-shrink-0 py-3 px-6 bg-background border-t border-border">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button
            onClick={prevSlide}
            className="flex items-center space-x-2 px-4 py-2 bg-muted hover:bg-muted/80 rounded-lg transition disabled:opacity-50"
            disabled={currentSlide === 0}
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="font-semibold text-sm">Previous</span>
          </button>

          <div className="flex items-center space-x-2">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`w-2.5 h-2.5 rounded-full transition ${index === currentSlide ? 'bg-primary w-7' : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'
                  }`}
              />
            ))}
          </div>

          <button
            onClick={nextSlide}
            className="flex items-center space-x-2 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg transition disabled:opacity-50"
            disabled={currentSlide === slides.length - 1}
          >
            <span className="font-semibold text-sm">Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PitchDeck;
