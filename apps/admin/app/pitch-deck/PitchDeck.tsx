'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Zap, Shield, Brain, Wrench, LineChart, Box, Users, Target, TrendingUp } from 'lucide-react';

const PitchDeck = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    // Slide 1: Title
    {
      title: "SynteraIQ",
      subtitle: "AI Automation Platform for Infrastructure Companies",
      content: (
        <div className="flex flex-col items-center justify-center h-full space-y-8">
          <div className="text-center">
            <div className="inline-block p-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl mb-6">
              <Zap className="w-20 h-20 text-white" />
            </div>
            <h1 className="text-6xl font-bold text-foreground mb-4">SynteraIQ</h1>
            <p className="text-3xl text-muted-foreground">Transforming Infrastructure Operations with AI</p>
          </div>
        </div>
      )
    },

    // Slide 2: Problem
    {
      title: "The Challenge",
      subtitle: "Infrastructure companies face critical operational bottlenecks",
      content: (
        <div className="grid grid-cols-2 gap-8 h-full">
          <div className="space-y-6">
            <div className="bg-red-50 dark:bg-red-950/20 p-6 rounded-xl border-l-4 border-red-500">
              <h3 className="text-xl font-bold text-foreground mb-3">Manual Workflows</h3>
              <p className="text-muted-foreground">Repetitive tasks consume 40% of employee time, from tracking purchase orders to managing regulatory correspondence</p>
            </div>
            <div className="bg-orange-50 dark:bg-orange-950/20 p-6 rounded-xl border-l-4 border-orange-500">
              <h3 className="text-xl font-bold text-foreground mb-3">Knowledge Silos</h3>
              <p className="text-muted-foreground">Critical information trapped in SOPs, manuals, and documents - difficult for field engineers to access when needed</p>
            </div>
          </div>
          <div className="space-y-6">
            <div className="bg-yellow-50 dark:bg-yellow-950/20 p-6 rounded-xl border-l-4 border-yellow-500">
              <h3 className="text-xl font-bold text-foreground mb-3">Limited Visibility</h3>
              <p className="text-muted-foreground">Lack of real-time insights into operations, costs, and system performance across airport facilities and infrastructure</p>
            </div>
            <div className="bg-red-50 dark:bg-red-950/20 p-6 rounded-xl border-l-4 border-red-500">
              <h3 className="text-xl font-bold text-foreground mb-3">Compliance Complexity</h3>
              <p className="text-muted-foreground">Managing regulatory requirements, NOC workflows, and third-party vendors requires significant manual effort</p>
            </div>
          </div>
        </div>
      )
    },

    // Slide 3: Solution
    {
      title: "Our Solution",
      subtitle: "End-to-end AI automation platform built for infrastructure",
      content: (
        <div className="flex flex-col justify-center h-full space-y-8">
          <div className="grid grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-xl text-white">
              <Brain className="w-12 h-12 mb-3" />
              <h3 className="text-xl font-bold mb-3">AI-Powered Platform</h3>
              <p className="text-blue-100">Intelligent automation that learns and adapts to your workflows</p>
            </div>
            <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 rounded-xl text-white">
              <Wrench className="w-12 h-12 mb-4" />
              <h3 className="text-xl font-bold mb-3">No-Code Builder</h3>
              <p className="text-purple-100">Build custom workflows without technical expertise</p>
            </div>
            <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 p-6 rounded-xl text-white">
              <Shield className="w-12 h-12 mb-4" />
              <h3 className="text-xl font-bold mb-3">Enterprise Ready</h3>
              <p className="text-indigo-100">RBAC, audit trails, observability, and compliance built-in</p>
            </div>
          </div>
          <div className="bg-muted/50 p-8 rounded-xl">
            <p className="text-xl text-center text-muted-foreground">
              <span className="font-bold text-foreground">SynteraIQ</span> transforms manual, time-consuming processes into automated, intelligent workflows that save time, reduce errors, and provide actionable insights
            </p>
          </div>
        </div>
      )
    },

    // Slide 4: Platform Architecture
    {
      title: "Platform Overview",
      subtitle: "Integrated modules for complete operational excellence",
      content: (
        <div className="flex flex-col justify-center h-full space-y-6">
          <div className="bg-gradient-to-r from-slate-700 to-slate-800 p-8 rounded-xl text-white">
            <h3 className="text-2xl font-bold mb-4 text-center">Core Platform Capabilities</h3>
            <div className="grid grid-cols-4 gap-6 mt-6">
              <div className="text-center">
                <Shield className="w-10 h-10 mx-auto mb-3 text-blue-300" />
                <p className="font-semibold">Audit Trail</p>
              </div>
              <div className="text-center">
                <LineChart className="w-10 h-10 mx-auto mb-3 text-green-300" />
                <p className="font-semibold">Observability</p>
              </div>
              <div className="text-center">
                <Brain className="w-10 h-10 mx-auto mb-3 text-purple-300" />
                <p className="font-semibold">AI Insights</p>
              </div>
              <div className="text-center">
                <Users className="w-10 h-10 mx-auto mb-3 text-orange-300" />
                <p className="font-semibold">RBAC</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6">
            <div className="bg-blue-50 dark:bg-blue-950/20 p-6 rounded-xl border-2 border-blue-200 dark:border-blue-800">
              <Wrench className="w-10 h-10 text-blue-600 mb-3" />
              <h4 className="font-bold text-lg mb-2">FieldIQ</h4>
              <p className="text-sm text-muted-foreground">AI SMEs for field engineers with instant access to SOPs and manuals</p>
            </div>
            <div className="bg-purple-50 dark:bg-purple-950/20 p-6 rounded-xl border-2 border-purple-200 dark:border-purple-800">
              <Zap className="w-10 h-10 text-purple-600 mb-3" />
              <h4 className="font-bold text-lg mb-2">Workflow Engine</h4>
              <p className="text-sm text-muted-foreground">Visual builder for creating custom automation pipelines</p>
            </div>
            <div className="bg-green-50 dark:bg-green-950/20 p-6 rounded-xl border-2 border-green-200 dark:border-green-800">
              <Box className="w-10 h-10 text-green-600 mb-3" />
              <h4 className="font-bold text-lg mb-2">KnowledgeIQ</h4>
              <p className="text-sm text-muted-foreground">Centralized knowledge base powering all modules</p>
            </div>
          </div>
        </div>
      )
    },

    // Slide 5: FieldIQ Module
    {
      title: "FieldIQ Module",
      subtitle: "AI-powered field engineer assistant",
      content: (
        <div className="grid grid-cols-2 gap-8 h-full">
          <div className="flex flex-col justify-center space-y-6">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-8 rounded-xl text-white">
              <Wrench className="w-16 h-16 mb-4" />
              <h3 className="text-3xl font-bold mb-4">FieldIQ</h3>
              <p className="text-xl text-blue-100">Your AI Subject Matter Expert in the Field</p>
            </div>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="bg-blue-100 dark:bg-blue-900/50 p-2 rounded-lg">
                  <Brain className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground">Instant Knowledge Access</h4>
                  <p className="text-muted-foreground">Query SOPs, manuals, and technical documents conversationally</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="bg-blue-100 dark:bg-blue-900/50 p-2 rounded-lg">
                  <Target className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground">Context-Aware Responses</h4>
                  <p className="text-muted-foreground">Get precise answers based on your specific equipment and situation</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="bg-blue-100 dark:bg-blue-900/50 p-2 rounded-lg">
                  <Zap className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground">Reduce Downtime</h4>
                  <p className="text-muted-foreground">Troubleshoot issues faster without waiting for experts</p>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-muted/30 rounded-xl p-6 flex items-center justify-center">
            <div className="bg-background rounded-lg shadow-xl p-6 w-full">
              <div className="space-y-4">
                <div className="bg-blue-50 dark:bg-blue-950/30 p-4 rounded-lg">
                  <p className="text-sm font-semibold text-blue-900 dark:text-blue-400 mb-2">Field Engineer:</p>
                  <p className="text-muted-foreground">"How do I reset the utility connection meter for Terminal 3?"</p>
                </div>
                <div className="bg-green-50 dark:bg-green-950/30 p-4 rounded-lg">
                  <p className="text-sm font-semibold text-green-900 dark:text-green-400 mb-2">FieldIQ:</p>
                  <p className="text-muted-foreground">"Based on SOP-UT-023, here are the steps: 1) Locate the main utility panel... 2) Press the reset button for 5 seconds... 3) Verify readings return to baseline..."</p>
                </div>
                <div className="text-xs text-muted-foreground text-center">
                  <p>✓ Source: Utility Connection SOP v3.2</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )
    },

    // Slide 6: Workflow Automation Engine
    {
      title: "Workflow Automation Engine",
      subtitle: "Build powerful automations without code",
      content: (
        <div className="flex flex-col justify-center h-full space-y-6">
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 rounded-xl text-white">
                <Zap className="w-12 h-12 mb-3" />
                <h3 className="text-2xl font-bold mb-2">Visual Workflow Builder</h3>
                <p className="text-purple-100">Drag-and-drop interface for building workflows</p>
              </div>
              <div className="bg-background border-2 border-purple-200 dark:border-purple-800 p-6 rounded-xl">
                <h4 className="font-bold text-lg mb-4 text-foreground">Key Features</h4>
                <ul className="space-y-3 text-muted-foreground">
                  <li className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    <span>Pre-built templates for common use cases</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    <span>Custom triggers and actions</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    <span>Multi-step approval workflows</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    <span>Integration with existing systems</span>
                  </li>
                </ul>
              </div>
            </div>
            <div className="bg-muted/30 rounded-xl p-6">
              <h4 className="font-bold text-lg mb-4 text-foreground">Build Once, Automate Forever</h4>
              <div className="space-y-3">
                <div className="bg-background p-4 rounded-lg border-l-4 border-blue-500">
                  <p className="font-semibold text-sm text-foreground">PO Tracker Alerts</p>
                  <p className="text-xs text-muted-foreground mt-1">Monitor expiry → Send alerts → Update dashboard</p>
                </div>
                <div className="bg-background p-4 rounded-lg border-l-4 border-green-500">
                  <p className="font-semibold text-sm text-foreground">Regulatory Correspondence</p>
                  <p className="text-xs text-muted-foreground mt-1">Parse email → Route queries → Track approvals → Send response</p>
                </div>
                <div className="bg-background p-4 rounded-lg border-l-4 border-purple-500">
                  <p className="font-semibold text-sm text-foreground">Disruption Alerts</p>
                  <p className="text-xs text-muted-foreground mt-1">Monitor sources → Detect events → Notify stakeholders</p>
                </div>
                <div className="bg-background p-4 rounded-lg border-l-4 border-orange-500">
                  <p className="font-semibold text-sm text-foreground">Invoice Follow-up</p>
                  <p className="text-xs text-muted-foreground mt-1">Track receivables → Send reminders → Generate reports</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )
    },

    // Slide 7: Use Cases
    {
      title: "Real-World Use Cases",
      subtitle: "Proven automations across departments",
      content: (
        <div className="grid grid-cols-3 gap-6 h-full">
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-blue-600 h-14 flex items-start justify-center text-center">Procurement & Supply Chain</h3>
            <div className="space-y-3">
              <div className="bg-background p-4 rounded-lg border border-border">
                <p className="font-semibold text-sm mb-1">PO Tracker with Alerts</p>
                <p className="text-xs text-muted-foreground">Automated notifications for PO expiry tracking</p>
              </div>
              <div className="bg-background p-4 rounded-lg border border-border">
                <p className="font-semibold text-sm mb-1">NFA Automation</p>
                <p className="text-xs text-muted-foreground">Comparison statements from uploaded documents</p>
              </div>
              <div className="bg-background p-4 rounded-lg border border-border">
                <p className="font-semibold text-sm mb-1">Vendor Recommendations</p>
                <p className="text-xs text-muted-foreground">AI-powered suggestions from ENFA repository</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xl font-bold text-purple-600 h-14 flex items-start justify-center text-center">Operations & Compliance</h3>
            <div className="space-y-3">
              <div className="bg-background p-4 rounded-lg border border-border">
                <p className="font-semibold text-sm mb-1">Utility Connection Requests</p>
                <p className="text-xs text-muted-foreground">Digitized power & water service management</p>
              </div>
              <div className="bg-background p-4 rounded-lg border border-border">
                <p className="font-semibold text-sm mb-1">Correspondence Management</p>
                <p className="text-xs text-muted-foreground">Automated regulatory email processing</p>
              </div>
              <div className="bg-background p-4 rounded-lg border border-border">
                <p className="font-semibold text-sm mb-1">TPSP NOC Workflow</p>
                <p className="text-xs text-muted-foreground">Third-party service provider automation</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xl font-bold text-green-600 h-14 flex items-start justify-center text-center">Finance & Analytics</h3>
            <div className="space-y-3">
              <div className="bg-background p-4 rounded-lg border border-border">
                <p className="font-semibold text-sm mb-1">Cash-flow Reports</p>
                <p className="text-xs text-muted-foreground">Automated generation from bank statements</p>
              </div>
              <div className="bg-background p-4 rounded-lg border border-border">
                <p className="font-semibold text-sm mb-1">SAP Receivables</p>
                <p className="text-xs text-muted-foreground">Payment follow-up and alert automation</p>
              </div>
              <div className="bg-background p-4 rounded-lg border border-border">
                <p className="font-semibold text-sm mb-1">Conversational Analytics</p>
                <p className="text-xs text-muted-foreground">Chat-bot on operational databases</p>
              </div>
            </div>
          </div>
        </div>
      )
    },

    // Slide 8: KnowledgeIQ
    {
      title: "KnowledgeIQ",
      subtitle: "The brain behind every module",
      content: (
        <div className="flex items-center justify-center h-full">
          <div className="max-w-4xl">
            <div className="bg-gradient-to-br from-green-500 to-green-600 p-8 rounded-xl text-white mb-8">
              <Box className="w-16 h-16 mb-4 mx-auto" />
              <h3 className="text-3xl font-bold text-center mb-4">KnowledgeIQ</h3>
              <p className="text-xl text-center text-green-100">Centralized Knowledge Base Powering All Modules</p>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="bg-background p-6 rounded-xl shadow-lg">
                <h4 className="font-bold text-lg mb-4 text-foreground">What It Does</h4>
                <ul className="space-y-3 text-muted-foreground">
                  <li className="flex items-start space-x-2">
                    <div className="w-6 h-6 bg-green-100 dark:bg-green-900/50 rounded flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-green-600 text-xs font-bold">✓</span>
                    </div>
                    <span>Stores and organizes all company documentation</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <div className="w-6 h-6 bg-green-100 dark:bg-green-900/50 rounded flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-green-600 text-xs font-bold">✓</span>
                    </div>
                    <span>Provides semantic search across all content</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <div className="w-6 h-6 bg-green-100 dark:bg-green-900/50 rounded flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-green-600 text-xs font-bold">✓</span>
                    </div>
                    <span>Keeps knowledge up-to-date automatically</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <div className="w-6 h-6 bg-green-100 dark:bg-green-900/50 rounded flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-green-600 text-xs font-bold">✓</span>
                    </div>
                    <span>Enables contextual AI responses</span>
                  </li>
                </ul>
              </div>

              <div className="bg-background p-6 rounded-xl shadow-lg">
                <h4 className="font-bold text-lg mb-4 text-foreground">Integration Across Platform</h4>
                <div className="space-y-3">
                  <div className="border-l-4 border-blue-500 pl-4 py-2">
                    <p className="font-semibold text-sm text-foreground">FieldIQ</p>
                    <p className="text-xs text-muted-foreground">Powers field engineer Q&A</p>
                  </div>
                  <div className="border-l-4 border-purple-500 pl-4 py-2">
                    <p className="font-semibold text-sm text-foreground">Workflow Engine</p>
                    <p className="text-xs text-muted-foreground">Provides context for decisions</p>
                  </div>
                  <div className="border-l-4 border-orange-500 pl-4 py-2">
                    <p className="font-semibold text-sm text-foreground">Analytics</p>
                    <p className="text-xs text-muted-foreground">Enriches reports with insights</p>
                  </div>
                  <div className="border-l-4 border-green-500 pl-4 py-2">
                    <p className="font-semibold text-sm text-foreground">Compliance</p>
                    <p className="text-xs text-muted-foreground">Ensures regulatory adherence</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )
    },

    // Slide 9: Benefits
    {
      title: "Measurable Impact",
      subtitle: "Transform operations across your organization",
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
              <h4 className="font-bold text-lg mb-2 text-foreground">Operational Efficiency</h4>
              <p className="text-muted-foreground">Automate repetitive workflows and free up teams for strategic work</p>
            </div>
            <div className="bg-background p-6 rounded-xl shadow-lg">
              <Shield className="w-10 h-10 text-green-600 mb-3" />
              <h4 className="font-bold text-lg mb-2 text-foreground">Enhanced Compliance & Security</h4>
              <p className="text-muted-foreground">Role-based access control, complete audit trails, and automated regulatory processes</p>
            </div>
            <div className="bg-background p-6 rounded-xl shadow-lg">
              <LineChart className="w-10 h-10 text-purple-600 mb-3" />
              <h4 className="font-bold text-lg mb-2 text-foreground">Data-Driven Insights</h4>
              <p className="text-muted-foreground">Real-time visibility into operations, costs, and performance</p>
            </div>
          </div>
        </div>
      )
    },

    // Slide 10: Why SynteraIQ
    {
      title: "Why SynteraIQ?",
      subtitle: "Purpose-built for infrastructure companies",
      content: (
        <div className="flex flex-col justify-center h-full space-y-6">
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="bg-blue-50 dark:bg-blue-950/20 p-6 rounded-xl border-l-4 border-blue-500">
                <h4 className="font-bold text-lg mb-2 text-foreground">Industry-Specific</h4>
                <p className="text-muted-foreground">Built specifically for infrastructure operations - airports, utilities, facilities management</p>
              </div>
              <div className="bg-purple-50 dark:bg-purple-950/20 p-6 rounded-xl border-l-4 border-purple-500">
                <h4 className="font-bold text-lg mb-2 text-foreground">Easy to Deploy</h4>
                <p className="text-muted-foreground">No-code workflow builder means your teams can create automations independently</p>
              </div>
              <div className="bg-green-50 dark:bg-green-950/20 p-6 rounded-xl border-l-4 border-green-500">
                <h4 className="font-bold text-lg mb-2 text-foreground">Enterprise Security</h4>
                <p className="text-muted-foreground">Built-in audit trails, RBAC, observability, and compliance features from day one</p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="bg-orange-50 dark:bg-orange-950/20 p-6 rounded-xl border-l-4 border-orange-500">
                <h4 className="font-bold text-lg mb-2 text-foreground">Comprehensive Platform</h4>
                <p className="text-muted-foreground">All modules integrated - from field support to workflow automation to analytics</p>
              </div>
              <div className="bg-indigo-50 dark:bg-indigo-950/20 p-6 rounded-xl border-l-4 border-indigo-500">
                <h4 className="font-bold text-lg mb-2 text-foreground">AI-First Approach</h4>
                <p className="text-muted-foreground">Leverage cutting-edge AI for intelligent automation and insights</p>
              </div>
              <div className="bg-pink-50 dark:bg-pink-950/20 p-6 rounded-xl border-l-4 border-pink-500">
                <h4 className="font-bold text-lg mb-2 text-foreground">Scalable & Flexible</h4>
                <p className="text-muted-foreground">Start with one use case, scale to enterprise-wide transformation</p>
              </div>
            </div>
          </div>
        </div>
      )
    },

    // Slide 11: Call to Action
    {
      title: "Ready to Transform Your Operations?",
      subtitle: "Join infrastructure leaders who are automating with SynteraIQ",
      content: (
        <div className="flex flex-col items-center justify-center h-full space-y-8">
          <div className="text-center max-w-3xl">
            <div className="inline-block p-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl mb-6">
              <Zap className="w-16 h-16 text-white" />
            </div>
            <h3 className="text-4xl font-bold text-foreground mb-6">Start Your Automation Journey Today</h3>
            <p className="text-xl text-muted-foreground mb-8">
              See how SynteraIQ can reduce manual work by 60% and transform your infrastructure operations with AI-powered automation
            </p>
            <div className="flex justify-center space-x-6">
              <div className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-lg font-bold text-lg cursor-pointer transition">
                Schedule a Demo
              </div>
              <div className="bg-background border-2 border-blue-600 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/20 px-8 py-4 rounded-lg font-bold text-lg cursor-pointer transition">
                View Use Cases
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
              <p className="text-sm text-muted-foreground">Deploy in weeks, not months</p>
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
