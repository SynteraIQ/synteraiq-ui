"use client";

import Link from "next/link";
import { Button } from "@synteraiq/design-system";
import { ArrowRight, Wrench, Clock, Shield, Users, BarChart3, AlertCircle, CheckCircle, Zap, Settings, Cpu, FileText, BookOpen, Brain, Search, MessageSquare, Layers, Building2, Package, HardHat } from "lucide-react";

const subOrganizations = [
  {
    title: "MRO (Maintenance, Repair, Operations)",
    icon: Settings,
    description: "Managing maintenance schedules, repairs, and operational efficiency",
    processes: ["Preventive maintenance", "Work order management", "Spare parts inventory"],
    playbooks: ["FieldEngineerIQ", "AssetIQ"]
  },
  {
    title: "Civil Projects",
    icon: Building2,
    description: "Infrastructure development, construction management, and civil works",
    processes: ["Project planning", "Resource allocation", "Quality control"],
    playbooks: ["ProjectIQ", "FieldEngineerIQ"]
  },
  {
    title: "Utilities & Facilities",
    icon: Cpu,
    description: "Power, water, HVAC systems, and facility infrastructure management",
    processes: ["Energy management", "Utility monitoring", "Facility optimization"],
    playbooks: ["AssetIQ", "FieldEngineerIQ"]
  },
  {
    title: "Asset Maintenance",
    icon: Package,
    description: "Equipment lifecycle management, condition monitoring, and reliability",
    processes: ["Asset tracking", "Condition-based maintenance", "Performance analytics"],
    playbooks: ["AssetIQ", "ProjectIQ"]
  }
];

const aiPlaybooks = [
  {
    name: "FieldEngineerIQ",
    description: "AI-powered knowledge assistant for field engineers",
    features: [
      "Instant access to SOPs and technical manuals",
      "Natural language Q&A for troubleshooting",
      "Offline-capable mobile access"
    ],
    metrics: "85% faster SOP access at GMR",
    highlight: "Deployed at GMR Delhi"
  },
  {
    name: "AssetIQ",
    description: "Intelligent asset lifecycle management",
    features: [
      "Predictive maintenance scheduling",
      "Real-time asset health monitoring",
      "Automated work order generation"
    ],
    metrics: "40% reduction in downtime"
  },
  {
    name: "ProjectIQ",
    description: "End-to-end project orchestration platform",
    features: [
      "Multi-stakeholder coordination",
      "Automated progress tracking",
      "Risk prediction and mitigation"
    ],
    metrics: "35% faster project delivery"
  }
];

const metrics = [
  { value: "35%", label: "Reduction in project cycle time" },
  { value: "50%", label: "Decrease in change order processing" },
  { value: "60%", label: "Improvement in resource utilization" },
  { value: "95%", label: "First-time quality achievement" }
];

const challenges = [
  "Complex project dependencies and critical path management",
  "Multi-disciplinary team coordination across locations",
  "Stringent quality standards and regulatory compliance",
  "Managing thousands of technical documents and revisions",
  "Real-time collaboration between design, procurement, and construction",
  "Integration with CAD, PLM, and ERP systems"
];

export default function EngineeringPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-orange-50 via-white to-white">
        <div className="container mx-auto px-4 lg:px-6 py-20 lg:py-24">
          <div className="max-w-5xl mx-auto text-center">
            <div className="inline-flex items-center space-x-2 bg-orange-100 text-orange-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              <Wrench className="w-4 h-4" />
              <span>Engineering</span>
            </div>

            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Transform engineering operations with
              <span className="block bg-gradient-to-r from-primary to-orange-600 bg-clip-text text-transparent mt-2">
                AI playbooks for every division
              </span>
            </h1>

            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              From MRO to civil projects, deploy specialized AI agents that orchestrate complex engineering workflows. FieldEngineerIQ proven at GMR Delhi - 85% faster SOP access for field teams.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/demo">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white">
                  See engineering solutions
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/resources/engineering-playbook">
                <Button size="lg" variant="outline">
                  Download engineering playbook
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-20 right-10 w-72 h-72 bg-orange-100 rounded-full opacity-20 blur-3xl" />
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-primary/20 rounded-full opacity-20 blur-3xl" />
      </section>

      {/* Industry Challenges */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                The complexity of modern engineering operations
              </h2>
              <p className="text-xl text-gray-600">
                Engineering organizations face mounting pressure to deliver faster while maintaining quality
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {challenges.map((challenge, index) => (
                <div key={index} className="flex items-start space-x-3 bg-white rounded-lg p-4">
                  <AlertCircle className="w-5 h-5 text-orange-500 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">{challenge}</span>
                </div>
              ))}
            </div>

            <div className="mt-12 bg-white rounded-xl p-8">
              <h3 className="font-semibold text-gray-900 mb-4">Industry Impact</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <div className="text-2xl font-bold text-gray-900">70%</div>
                  <p className="text-sm text-gray-600">Of projects exceed initial budget</p>
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">45%</div>
                  <p className="text-sm text-gray-600">Time spent on administrative tasks</p>
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">$1.2T</div>
                  <p className="text-sm text-gray-600">Annual waste in construction globally</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Organizational Structure */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <div className="inline-flex items-center space-x-2 bg-orange-100 text-orange-700 px-4 py-2 rounded-full text-sm font-semibold mb-4">
                <Layers className="w-4 h-4" />
                <span>Engineering Divisions</span>
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                AI playbooks tailored for each engineering division
              </h2>
              <p className="text-xl text-gray-600">
                Specialized automation for MRO, projects, utilities, and asset teams
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {subOrganizations.map((org, index) => {
                const Icon = org.icon;
                return (
                  <div key={index} className="bg-gradient-to-br from-white to-orange-50 rounded-xl p-6 border border-orange-200 hover:shadow-lg transition-shadow">
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center text-white flex-shrink-0">
                        <Icon className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">{org.title}</h3>
                        <p className="text-gray-600 mb-3">{org.description}</p>

                        <div className="mb-3">
                          <p className="text-sm font-medium text-gray-700 mb-2">Key Processes:</p>
                          <div className="flex flex-wrap gap-2">
                            {org.processes.map((process, idx) => (
                              <span key={idx} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                                {process}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-2">AI Playbooks:</p>
                          <div className="flex flex-wrap gap-2">
                            {org.playbooks.map((playbook, idx) => (
                              <span key={idx} className="text-xs bg-orange-100 text-orange-700 font-semibold px-2 py-1 rounded">
                                {playbook}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* AI Playbooks Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <div className="inline-flex items-center space-x-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-semibold mb-4">
                <Zap className="w-4 h-4" />
                <span>Engineering AI Playbooks</span>
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Pre-built playbooks for engineering excellence
              </h2>
              <p className="text-xl text-gray-600">
                Deploy proven AI agents designed for engineering operations
              </p>
            </div>

            <div className="space-y-8">
              {aiPlaybooks.map((playbook, index) => (
                <div key={index} className="bg-white rounded-xl shadow-lg overflow-hidden">
                  <div className="p-8">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">{playbook.name}</h3>
                        <p className="text-gray-600">{playbook.description}</p>
                      </div>
                      {playbook.highlight && (
                        <div className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
                          {playbook.highlight}
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-3">Key Features:</h4>
                        <ul className="space-y-2">
                          {playbook.features.map((feature, idx) => (
                            <li key={idx} className="flex items-start">
                              <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                              <span className="text-gray-700">{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="bg-gradient-to-br from-orange-50 to-yellow-50 rounded-lg p-6">
                        <h4 className="font-semibold text-gray-900 mb-2">Proven Results:</h4>
                        <p className="text-2xl font-bold text-orange-600">{playbook.metrics}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Solution Features */}
      <section className="py-20 bg-gradient-to-br from-orange-50 to-yellow-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Built for engineering excellence
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: Cpu,
                  title: "Digital Twin Integration",
                  description: "Connect with BIM, CAD, and simulation tools for real-time project visibility"
                },
                {
                  icon: Settings,
                  title: "Automated Workflows",
                  description: "Streamline RFIs, submittals, and change orders with intelligent routing"
                },
                {
                  icon: Shield,
                  title: "Compliance Management",
                  description: "Ensure adherence to ISO, ASME, and industry-specific standards"
                },
                {
                  icon: Users,
                  title: "Stakeholder Collaboration",
                  description: "Coordinate contractors, suppliers, and internal teams seamlessly"
                },
                {
                  icon: FileText,
                  title: "Document Control",
                  description: "Manage revisions, approvals, and distribution automatically"
                },
                {
                  icon: BarChart3,
                  title: "Project Analytics",
                  description: "Real-time KPIs, earned value analysis, and predictive insights"
                }
              ].map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div key={index} className="bg-white rounded-xl p-6">
                    <Icon className="w-8 h-8 text-primary mb-3" />
                    <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                    <p className="text-sm text-gray-600">{feature.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* FieldIQ Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <div className="inline-flex items-center space-x-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
                  <Brain className="w-4 h-4" />
                  <span>FieldIQ - AI-Powered Knowledge Assistant</span>
                </div>

                <h2 className="text-3xl font-bold text-gray-900 mb-6">
                  Instant access to SOPs and manuals with AI
                </h2>

                <p className="text-gray-600 mb-6">
                  FieldIQ revolutionizes how field engineers access critical information. Instead of searching through hundreds of pages of documentation, engineers can simply ask questions and get instant, accurate answers powered by AI.
                </p>

                <div className="space-y-4 mb-6">
                  <div className="flex items-start space-x-3">
                    <MessageSquare className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-gray-900">Natural Language Queries</h4>
                      <p className="text-sm text-gray-600">Ask questions in plain English and get precise answers from your technical documentation</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <Search className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-gray-900">Intelligent Search</h4>
                      <p className="text-sm text-gray-600">AI understands context and technical terminology to provide the most relevant information</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <BookOpen className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-gray-900">Comprehensive Knowledge Base</h4>
                      <p className="text-sm text-gray-600">Upload and organize all SOPs, manuals, and technical documentation in one centralized platform</p>
                    </div>
                  </div>
                </div>

                <Link href="/demo/fieldiq">
                  <Button className="bg-primary hover:bg-primary/90 text-white">
                    See FieldIQ in Action
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>

              <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-8">
                <h3 className="font-semibold text-gray-900 mb-6">FieldIQ Benefits</h3>

                <div className="space-y-4 mb-6">
                  <div className="bg-white rounded-lg p-4">
                    <div className="text-2xl font-bold text-primary mb-1">85%</div>
                    <p className="text-sm text-gray-600">Reduction in time spent searching for information</p>
                  </div>

                  <div className="bg-white rounded-lg p-4">
                    <div className="text-2xl font-bold text-primary mb-1">99%</div>
                    <p className="text-sm text-gray-600">Accuracy in retrieving relevant procedures</p>
                  </div>

                  <div className="bg-white rounded-lg p-4">
                    <div className="text-2xl font-bold text-primary mb-1">24/7</div>
                    <p className="text-sm text-gray-600">Instant access to critical information</p>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-6">
                  <h4 className="font-semibold text-gray-900 mb-3">Perfect for:</h4>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-center">
                      <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                      <span>Field service engineers</span>
                    </li>
                    <li className="flex items-center">
                      <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                      <span>Maintenance technicians</span>
                    </li>
                    <li className="flex items-center">
                      <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                      <span>Operations teams</span>
                    </li>
                    <li className="flex items-center">
                      <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                      <span>Quality inspectors</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="mt-12 bg-gray-50 rounded-xl p-8">
              <h3 className="font-semibold text-gray-900 mb-4">How FieldIQ Works</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center font-semibold mx-auto mb-3">1</div>
                  <h4 className="font-semibold text-gray-900 mb-1">Upload Documents</h4>
                  <p className="text-sm text-gray-600">Upload SOPs, manuals, and technical documentation</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center font-semibold mx-auto mb-3">2</div>
                  <h4 className="font-semibold text-gray-900 mb-1">AI Processing</h4>
                  <p className="text-sm text-gray-600">AI analyzes and indexes all content for intelligent retrieval</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center font-semibold mx-auto mb-3">3</div>
                  <h4 className="font-semibold text-gray-900 mb-1">Ask Questions</h4>
                  <p className="text-sm text-gray-600">Engineers ask questions in natural language</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center font-semibold mx-auto mb-3">4</div>
                  <h4 className="font-semibold text-gray-900 mb-1">Get Answers</h4>
                  <p className="text-sm text-gray-600">Receive accurate answers with source references</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Engineering Disciplines */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Supporting all engineering disciplines
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Civil & Infrastructure</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span>Transportation projects</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span>Utility infrastructure</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span>Environmental engineering</span>
                  </li>
                </ul>
              </div>

              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Mechanical & Industrial</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span>Equipment design</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span>Manufacturing processes</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span>HVAC systems</span>
                  </li>
                </ul>
              </div>

              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Electrical & Controls</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span>Power distribution</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span>Control systems</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span>Instrumentation</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Proven results in engineering operations
              </h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {metrics.map((metric, index) => (
                <div key={index} className="text-center">
                  <div className="text-3xl font-bold text-primary mb-2">{metric.value}</div>
                  <p className="text-sm text-gray-600">{metric.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-16 bg-gradient-to-r from-orange-600 to-red-600 rounded-xl p-8 text-white">
              <h3 className="text-2xl font-bold mb-4">GMR Engineering Success Story</h3>
              <blockquote className="text-lg mb-6">
                "FieldEngineerIQ transformed how our engineering teams access critical information. Our MRO division can now instantly access SOPs, while our civil projects team uses ProjectIQ to coordinate complex infrastructure work. The division-specific approach ensures each team has exactly the tools they need."
              </blockquote>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">Engineering Leadership</p>
                  <p className="text-sm opacity-90">GMR Airports Engineering Division</p>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold">85%</div>
                  <p className="text-sm opacity-90">Faster SOP access</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Integration Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Seamless integration with engineering tools
              </h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                "AutoCAD",
                "Revit/BIM",
                "SAP",
                "Oracle Primavera",
                "Microsoft Project",
                "SharePoint",
                "PLM Systems",
                "ERP Platforms"
              ].map((system, index) => (
                <div key={index} className="bg-gray-50 rounded-lg p-4 text-center">
                  <CheckCircle className="w-6 h-6 text-green-500 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-700">{system}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gray-900 text-white">
        <div className="container mx-auto px-4 lg:px-6 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">
            Ready to transform your engineering operations?
          </h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            Discover how intelligent orchestration can accelerate project delivery and improve quality
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/demo">
              <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100">
                Schedule your demo
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" className="bg-transparent border-2 border-white text-white hover:bg-white/10">
                Talk to engineering experts
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}