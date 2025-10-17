"use client";

import Link from "next/link";
import { Button } from "@synteraiq/design-system";
import { ArrowRight, Workflow, MousePointer, Zap, GitBranch, Play, Layers, Code, Eye, Check } from "lucide-react";

export default function WorkflowBuilderPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto px-4 lg:px-6 py-20 lg:py-24">
          <div className="max-w-5xl mx-auto text-center">
            <div className="inline-flex items-center space-x-2 bg-purple-100 text-purple-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              <Workflow className="w-4 h-4" />
              <span>Visual Workflow Builder</span>
            </div>

            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Build complex workflows
              <span className="block text-primary mt-2">without writing code</span>
            </h1>

            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Our intuitive drag-and-drop interface makes it easy to design, test, and deploy sophisticated business processes in minutes, not months.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/demo">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white">
                  Try workflow builder
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/docs/workflow-builder">
                <Button size="lg" variant="outline">
                  View documentation
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Everything you need to build powerful workflows
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[
              {
                icon: MousePointer,
                title: "Drag & Drop Interface",
                description: "Build workflows visually with our intuitive canvas. No coding required.",
              },
              {
                icon: GitBranch,
                title: "Conditional Logic",
                description: "Add if/then branches, loops, and parallel paths to handle any scenario.",
              },
              {
                icon: Zap,
                title: "1000+ Integrations",
                description: "Connect to any system with pre-built connectors and APIs.",
              },
              {
                icon: Eye,
                title: "Real-time Preview",
                description: "See your workflow in action as you build with live preview.",
              },
              {
                icon: Play,
                title: "Test & Debug",
                description: "Run test scenarios and debug workflows before deployment.",
              },
              {
                icon: Code,
                title: "Advanced Scripting",
                description: "Add custom logic with JavaScript when you need more control.",
              },
            ].map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="bg-gray-50 rounded-xl p-6">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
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

      {/* Visual Demo Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6">
                  Design workflows your way
                </h2>
                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Visual Canvas</h3>
                    <p className="text-gray-600">
                      Drag and drop components onto the canvas to build your workflow. Connect steps with simple click and drag actions.
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Component Library</h3>
                    <p className="text-gray-600">
                      Access hundreds of pre-built components for common tasks like approvals, notifications, data transformations, and more.
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Smart Suggestions</h3>
                    <p className="text-gray-600">
                      AI-powered recommendations help you build better workflows faster with best practices built in.
                    </p>
                  </div>
                </div>
              </div>

              <div className="relative">
                <div className="bg-white rounded-xl shadow-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-semibold text-gray-700">Workflow Canvas</span>
                    <div className="flex space-x-2">
                      <button className="px-3 py-1 text-xs bg-gray-100 rounded hover:bg-gray-200">Save</button>
                      <button className="px-3 py-1 text-xs bg-primary text-white rounded hover:bg-primary/90">Deploy</button>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-32 h-10 bg-blue-100 rounded flex items-center justify-center text-sm">Start</div>
                      <div className="w-8 h-0.5 bg-gray-300"></div>
                      <div className="w-32 h-10 bg-purple-100 rounded flex items-center justify-center text-sm">Get Data</div>
                    </div>
                    <div className="flex items-center space-x-3 ml-44">
                      <div className="w-8 h-0.5 bg-gray-300"></div>
                      <div className="w-32 h-10 bg-green-100 rounded flex items-center justify-center text-sm">Process</div>
                    </div>
                    <div className="flex items-center space-x-3 ml-44">
                      <div className="w-8 h-0.5 bg-gray-300"></div>
                      <div className="w-32 h-10 bg-yellow-100 rounded flex items-center justify-center text-sm">Approve</div>
                    </div>
                    <div className="flex items-center space-x-3 ml-44">
                      <div className="w-8 h-0.5 bg-gray-300"></div>
                      <div className="w-32 h-10 bg-orange-100 rounded flex items-center justify-center text-sm">Complete</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow Components */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Powerful components for any use case
            </h2>
            <p className="text-xl text-gray-600">
              Build sophisticated workflows with our comprehensive component library
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {[
              "Approvals", "Notifications", "Data Transform", "API Calls",
              "Conditions", "Loops", "Timers", "Forms",
              "Documents", "Signatures", "Payments", "Reports",
              "AI Actions", "Webhooks", "Database", "File Storage",
            ].map((component, index) => (
              <div key={index} className="bg-gray-50 rounded-lg p-4 text-center hover:bg-gray-100 transition-colors cursor-pointer">
                <Layers className="w-6 h-6 text-primary mx-auto mb-2" />
                <span className="text-sm font-medium text-gray-900">{component}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 bg-gradient-to-br from-primary/5 to-primary/10">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Why teams love our workflow builder
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[
                {
                  title: "10x Faster Development",
                  description: "Build workflows in hours instead of months with visual design tools",
                },
                {
                  title: "No Code Required",
                  description: "Business users can create and modify workflows without IT involvement",
                },
                {
                  title: "Enterprise Scale",
                  description: "Handle millions of workflow executions with high performance",
                },
                {
                  title: "Version Control",
                  description: "Track changes, collaborate, and rollback when needed",
                },
              ].map((benefit, index) => (
                <div key={index} className="bg-white rounded-xl p-6">
                  <Check className="w-8 h-8 text-green-500 mb-3" />
                  <h3 className="font-semibold text-gray-900 mb-2">{benefit.title}</h3>
                  <p className="text-gray-600">{benefit.description}</p>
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
            Start building workflows today
          </h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            Join thousands of teams using our workflow builder to automate their business processes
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
                Watch demo
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}