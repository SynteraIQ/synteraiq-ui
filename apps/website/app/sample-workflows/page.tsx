"use client";

import { useState } from "react";
import { ArrowRight, ChevronRight, Clock, CheckCircle, AlertCircle, Users, FileText, Mail, Database, Bell, DollarSign, Building, Brain, Zap, Shield, BarChart3 } from "lucide-react";

const workflows = [
  {
    id: "capex-pr",
    title: "CAPEX to PR Automation",
    department: "SPG",
    icon: DollarSign,
    color: "blue",
    description: "AI agents automate capital expenditure approvals and streamline procurement",
    steps: [
      { name: "CAPEX Request Initiation", icon: FileText, duration: "2 min" },
      { name: "Budget Validation", icon: DollarSign, duration: "Automated" },
      { name: "Department Head Approval", icon: Users, duration: "1-2 hours" },
      { name: "Finance Review", icon: BarChart3, duration: "30 min" },
      { name: "Auto-generate PR", icon: Zap, duration: "Instant" },
      { name: "ERP System Update", icon: Database, duration: "Automated" }
    ],
    benefits: ["60% faster approvals", "Zero manual errors", "Real-time tracking"],
    triggers: ["CAPEX form submission", "Budget threshold reached", "Quarterly planning"]
  },
  {
    id: "po-tracker",
    title: "PO Tracker with Alerts",
    department: "P&C",
    icon: Bell,
    color: "green",
    description: "AI-powered PO tracking with intelligent alerts and predictive insights",
    steps: [
      { name: "PO Upload/Import", icon: FileText, duration: "Bulk import" },
      { name: "Data Extraction (AI)", icon: Brain, duration: "Automated" },
      { name: "Expiry Date Monitoring", icon: Clock, duration: "Continuous" },
      { name: "Alert Configuration", icon: Bell, duration: "One-time setup" },
      { name: "Automated Notifications", icon: Mail, duration: "As configured" },
      { name: "Dashboard Updates", icon: BarChart3, duration: "Real-time" }
    ],
    benefits: ["Never miss PO expiry", "Automated reminders", "Centralized tracking"],
    triggers: ["PO expiry approaching", "New PO uploaded", "Milestone dates"]
  },
  {
    id: "vendor-recommendations",
    title: "Vendor Recommendations (ENFA)",
    department: "P&C",
    icon: Users,
    color: "purple",
    description: "Intelligent agents analyze vendor data and recommend optimal suppliers",
    steps: [
      { name: "Project Requirements Input", icon: FileText, duration: "5 min" },
      { name: "ENFA Repository Scan", icon: Database, duration: "Automated" },
      { name: "AI Analysis & Matching", icon: Brain, duration: "30 sec" },
      { name: "Vendor Scoring", icon: BarChart3, duration: "Automated" },
      { name: "Recommendation Report", icon: FileText, duration: "Instant" },
      { name: "Approval Workflow", icon: Users, duration: "1-2 hours" }
    ],
    benefits: ["Data-driven selection", "75% faster vendor discovery", "Historical performance insights"],
    triggers: ["New project initiated", "RFP creation", "Vendor evaluation request"]
  },
  {
    id: "ucr",
    title: "Utility Connection Requests",
    department: "P&E",
    icon: Zap,
    color: "yellow",
    description: "AI agents manage utility requests with predictive billing and anomaly detection",
    steps: [
      { name: "Online Request Form", icon: FileText, duration: "10 min" },
      { name: "Auto-validation", icon: CheckCircle, duration: "Instant" },
      { name: "Technical Review", icon: Users, duration: "2-4 hours" },
      { name: "Work Order Generation", icon: FileText, duration: "Automated" },
      { name: "Installation Tracking", icon: Clock, duration: "Real-time" },
      { name: "Automated Billing", icon: DollarSign, duration: "Monthly" },
      { name: "Anomaly Detection (AI)", icon: AlertCircle, duration: "Continuous" }
    ],
    benefits: ["80% faster processing", "Automated billing", "Proactive anomaly alerts"],
    triggers: ["New tenant onboarding", "Utility upgrade request", "Billing cycle"]
  },
  {
    id: "space-allocation",
    title: "Space Allocation & HOTO",
    department: "Aero",
    icon: Building,
    color: "orange",
    description: "Agentic automation for space allocation with AI-driven approval routing",
    steps: [
      { name: "Space Request", icon: FileText, duration: "5 min" },
      { name: "Availability Check", icon: Database, duration: "Automated" },
      { name: "Commercial Evaluation", icon: DollarSign, duration: "30 min" },
      { name: "Multi-level Approvals", icon: Users, duration: "1-2 days" },
      { name: "Agreement Generation", icon: FileText, duration: "Automated" },
      { name: "HOTO Checklist", icon: CheckCircle, duration: "Guided" },
      { name: "Digital Handover", icon: Shield, duration: "30 min" }
    ],
    benefits: ["Complete digital trail", "50% faster handover", "Zero documentation gaps"],
    triggers: ["Space request", "Lease expiry", "Handover scheduled"]
  },
  {
    id: "correspondence-mgmt",
    title: "Correspondence Management",
    department: "SPG",
    icon: Mail,
    color: "blue",
    description: "AI agents handle correspondence with intelligent routing and auto-responses",
    steps: [
      { name: "Email Receipt", icon: Mail, duration: "Instant" },
      { name: "AI Query Extraction", icon: Brain, duration: "30 sec" },
      { name: "Query Classification", icon: FileText, duration: "Automated" },
      { name: "Stakeholder Assignment", icon: Users, duration: "Automated" },
      { name: "Response Drafting", icon: FileText, duration: "1-2 hours" },
      { name: "Multi-level Review", icon: Shield, duration: "2-4 hours" },
      { name: "Final Response", icon: Mail, duration: "Automated" }
    ],
    benefits: ["90% faster response", "Complete audit trail", "Consistent communication"],
    triggers: ["Regulatory email received", "Query deadline approaching", "Escalation needed"]
  },
  {
    id: "aodb-analytics",
    title: "AODB Conversational Analytics",
    department: "APOC",
    icon: Brain,
    color: "indigo",
    description: "Conversational AI agents provide real-time operational insights and predictions",
    steps: [
      { name: "Natural Language Query", icon: Mail, duration: "User input" },
      { name: "Intent Recognition", icon: Brain, duration: "Instant" },
      { name: "AODB Data Fetch", icon: Database, duration: "< 1 sec" },
      { name: "Data Processing", icon: Zap, duration: "Automated" },
      { name: "Visualization Generation", icon: BarChart3, duration: "2-3 sec" },
      { name: "Interactive Response", icon: Brain, duration: "Real-time" }
    ],
    benefits: ["Instant insights", "No SQL knowledge needed", "Visual analytics"],
    triggers: ["User query", "Scheduled reports", "Anomaly detected"]
  },
  {
    id: "disruption-alerts",
    title: "Disruption Alerts System",
    department: "APOC",
    icon: AlertCircle,
    color: "red",
    description: "Predictive AI agents monitor and alert for potential disruptions",
    steps: [
      { name: "Data Source Monitoring", icon: Database, duration: "Continuous" },
      { name: "Pattern Recognition (AI)", icon: Brain, duration: "Real-time" },
      { name: "Threat Assessment", icon: AlertCircle, duration: "Automated" },
      { name: "Alert Generation", icon: Bell, duration: "Instant" },
      { name: "Stakeholder Notification", icon: Mail, duration: "< 30 sec" },
      { name: "Response Tracking", icon: CheckCircle, duration: "Ongoing" }
    ],
    benefits: ["Proactive alerts", "Multi-source monitoring", "Rapid response"],
    triggers: ["Weather changes", "System anomalies", "Security events", "Flight disruptions"]
  },
  {
    id: "cashflow-reports",
    title: "Cash Flow Report Automation",
    department: "Finance",
    icon: DollarSign,
    color: "green",
    description: "AI-powered cash flow analysis from bank statements",
    steps: [
      { name: "Statement Upload", icon: FileText, duration: "Drag & drop" },
      { name: "OCR Processing", icon: Brain, duration: "30 sec" },
      { name: "Transaction Categorization (AI)", icon: Brain, duration: "Automated" },
      { name: "Cash Flow Calculation", icon: BarChart3, duration: "Instant" },
      { name: "Report Generation", icon: FileText, duration: "Automated" },
      { name: "Excel Export", icon: Database, duration: "One-click" }
    ],
    benefits: ["95% time savings", "99.9% accuracy", "Instant reports"],
    triggers: ["Statement uploaded", "Month-end", "On-demand request"]
  },
  {
    id: "sap-receivables",
    title: "SAP Receivables Automation",
    department: "Non-Aero",
    icon: BarChart3,
    color: "indigo",
    description: "Automated receivables management and follow-ups",
    steps: [
      { name: "SAP Data Sync", icon: Database, duration: "Daily" },
      { name: "Aging Analysis", icon: Clock, duration: "Automated" },
      { name: "Alert Generation (>15 days)", icon: AlertCircle, duration: "Automated" },
      { name: "Follow-up Email Draft (AI)", icon: Mail, duration: "Automated" },
      { name: "Manager Approval", icon: Users, duration: "30 min" },
      { name: "Automated Send", icon: Mail, duration: "Scheduled" }
    ],
    benefits: ["40% faster collections", "Zero missed follow-ups", "Improved cash flow"],
    triggers: ["Receivable aging threshold", "Payment overdue", "Daily schedule"]
  },
  {
    id: "nfa-automation",
    title: "NFA Creation Automation",
    department: "P&C",
    icon: FileText,
    color: "purple",
    description: "Agentic NFA creation with AI-powered comparative analysis",
    steps: [
      { name: "Document Upload", icon: FileText, duration: "Bulk upload" },
      { name: "Data Extraction (AI)", icon: Brain, duration: "1 min" },
      { name: "Comparative Analysis", icon: BarChart3, duration: "Automated" },
      { name: "NFA Template Population", icon: FileText, duration: "Automated" },
      { name: "Price Round Comparison", icon: DollarSign, duration: "Instant" },
      { name: "Alert Configuration", icon: Bell, duration: "Setup once" },
      { name: "Excel Export", icon: Database, duration: "One-click" }
    ],
    benefits: ["70% faster NFA creation", "Multi-round analysis", "Standardized format"],
    triggers: ["Vendor quotes received", "Procurement initiated", "Comparison needed"]
  },
  {
    id: "tpsp-noc",
    title: "TPSP NOC Workflow",
    department: "BE",
    icon: Shield,
    color: "teal",
    description: "Third-party service provider onboarding and NOC management",
    steps: [
      { name: "TPSP Application", icon: FileText, duration: "Online form" },
      { name: "Document Verification", icon: Shield, duration: "1 hour" },
      { name: "Background Check", icon: Users, duration: "1-2 days" },
      { name: "NOC Generation", icon: FileText, duration: "Automated" },
      { name: "Agreement Execution", icon: Shield, duration: "Digital" },
      { name: "Billing Setup", icon: DollarSign, duration: "Automated" },
      { name: "Revenue Tracking", icon: BarChart3, duration: "Continuous" }
    ],
    benefits: ["60% faster onboarding", "Complete compliance", "Automated revenue tracking"],
    triggers: ["New TPSP application", "NOC renewal", "Agreement expiry"]
  }
];

const departmentColors: { [key: string]: string } = {
  SPG: "bg-blue-100 text-blue-700",
  "P&C": "bg-green-100 text-green-700",
  "P&E": "bg-yellow-100 text-yellow-700",
  Aero: "bg-orange-100 text-orange-700",
  APOC: "bg-red-100 text-red-700",
  Finance: "bg-purple-100 text-purple-700",
  "Non-Aero": "bg-indigo-100 text-indigo-700",
  BE: "bg-teal-100 text-teal-700"
};

export default function SampleWorkflowsPage() {
  const [selectedWorkflow, setSelectedWorkflow] = useState(workflows[0]);
  const [activeStep, setActiveStep] = useState(0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-blue-50 to-white py-12 lg:py-16">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
              Sample Workflow Playbooks
            </h1>
            <p className="text-xl text-gray-600">
              See how SynteraIQ transforms complex processes into intelligent, automated workflows
            </p>
          </div>
        </div>
      </section>

      {/* Workflow Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-7xl mx-auto">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">GMR Hyderabad Use Cases</h2>
              <p className="text-gray-600">Click on any workflow to see the detailed automation pipeline</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-12">
              {workflows.map((workflow) => {
                const Icon = workflow.icon;
                return (
                  <div
                    key={workflow.id}
                    onClick={() => {
                      setSelectedWorkflow(workflow);
                      setActiveStep(0);
                    }}
                    className={`bg-white rounded-lg p-4 cursor-pointer hover:shadow-lg transition-all border-2 ${
                      selectedWorkflow.id === workflow.id ? 'border-primary' : 'border-transparent'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <Icon className="w-8 h-8 text-primary" />
                      <span className={`text-xs px-2 py-1 rounded-full font-semibold ${departmentColors[workflow.department]}`}>
                        {workflow.department}
                      </span>
                    </div>
                    <h3 className="font-semibold text-gray-900 text-sm mb-2">{workflow.title}</h3>
                    <p className="text-xs text-gray-600">{workflow.description}</p>
                  </div>
                );
              })}
            </div>

            {/* Selected Workflow Detail */}
            <div className="bg-white rounded-xl shadow-lg p-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{selectedWorkflow.title}</h2>
                  <p className="text-gray-600 mt-1">{selectedWorkflow.description}</p>
                </div>
                <span className={`px-3 py-1 rounded-full font-semibold ${departmentColors[selectedWorkflow.department]}`}>
                  {selectedWorkflow.department}
                </span>
              </div>

              {/* Workflow Pipeline */}
              <div className="mb-8">
                <h3 className="font-semibold text-gray-900 mb-4">Workflow Pipeline</h3>
                <div className="relative">
                  {/* Progress Bar */}
                  <div className="absolute top-8 left-0 right-0 h-1 bg-gray-200">
                    <div
                      className="h-full bg-primary transition-all duration-500"
                      style={{ width: `${(activeStep / (selectedWorkflow.steps.length - 1)) * 100}%` }}
                    />
                  </div>

                  {/* Steps */}
                  <div className="relative grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {selectedWorkflow.steps.map((step, index) => {
                      const StepIcon = step.icon;
                      return (
                        <div
                          key={index}
                          onClick={() => setActiveStep(index)}
                          className="cursor-pointer"
                        >
                          <div className="text-center">
                            <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center transition-all ${
                              index <= activeStep ? 'bg-primary text-white' : 'bg-gray-100 text-gray-400'
                            }`}>
                              <StepIcon className="w-6 h-6" />
                            </div>
                            <p className="text-xs font-medium mt-2 text-gray-900">{step.name}</p>
                            <p className="text-xs text-gray-500 mt-1">{step.duration}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Workflow Details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Triggers */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                    <Zap className="w-4 h-4 mr-2 text-yellow-500" />
                    Triggers
                  </h4>
                  <ul className="space-y-2">
                    {selectedWorkflow.triggers.map((trigger, index) => (
                      <li key={index} className="text-sm text-gray-600 flex items-start">
                        <ChevronRight className="w-3 h-3 mr-1 mt-0.5 flex-shrink-0 text-gray-400" />
                        {trigger}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Benefits */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                    <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
                    Key Benefits
                  </h4>
                  <ul className="space-y-2">
                    {selectedWorkflow.benefits.map((benefit, index) => (
                      <li key={index} className="text-sm text-gray-600 flex items-start">
                        <ChevronRight className="w-3 h-3 mr-1 mt-0.5 flex-shrink-0 text-gray-400" />
                        {benefit}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Integration Points */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                    <Database className="w-4 h-4 mr-2 text-blue-500" />
                    Integrations
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {["SAP", "Email", "AODB", "ERP", "SharePoint"].map((integration, index) => (
                      <span key={index} className="text-xs bg-white px-2 py-1 rounded-full text-gray-600">
                        {integration}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Active Step Detail */}
              <div className="mt-8 p-6 bg-blue-50 rounded-lg">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center flex-shrink-0">
                    {(() => {
                      const StepIcon = selectedWorkflow.steps[activeStep].icon;
                      return <StepIcon className="w-6 h-6" />;
                    })()}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">
                      Step {activeStep + 1}: {selectedWorkflow.steps[activeStep].name}
                    </h4>
                    <p className="text-sm text-gray-600 mb-2">
                      Duration: {selectedWorkflow.steps[activeStep].duration}
                    </p>
                    <p className="text-sm text-gray-700">
                      This step is fully automated using AI and intelligent routing to ensure accurate and timely processing.
                      The system validates data, applies business rules, and routes to appropriate stakeholders when needed.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                How SynteraIQ Orchestration Works
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">1. Design</h3>
                <p className="text-sm text-gray-600">
                  Create playbooks using our visual workflow builder or pre-built templates
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Brain className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">2. Automate</h3>
                <p className="text-sm text-gray-600">
                  AI handles data extraction, decision making, and intelligent routing
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">3. Collaborate</h3>
                <p className="text-sm text-gray-600">
                  Seamlessly involve stakeholders only when human input is needed
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">4. Optimize</h3>
                <p className="text-sm text-gray-600">
                  Monitor performance and continuously improve with analytics
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gray-900 text-white">
        <div className="container mx-auto px-4 lg:px-6 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to automate your workflows?
          </h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            See these playbooks in action with a personalized demo
          </p>
          <a href="/demo" className="inline-flex items-center bg-white text-gray-900 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
            Request Demo
            <ArrowRight className="w-4 h-4 ml-2" />
          </a>
        </div>
      </section>
    </div>
  );
}