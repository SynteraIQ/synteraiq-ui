"use client";

import Link from "next/link";
import { Button } from "@synteraiq/design-system";
import { ArrowRight, Brain, Sparkles, TrendingUp, Bot, BarChart3, Shield, Cpu, Zap, Check } from "lucide-react";

const aiCapabilities = [
  {
    icon: Brain,
    title: "Intelligent Process Mining",
    description: "Discover optimization opportunities by analyzing historical process data and identifying patterns",
  },
  {
    icon: TrendingUp,
    title: "Predictive Analytics",
    description: "Anticipate bottlenecks, resource needs, and potential issues before they impact operations",
  },
  {
    icon: Bot,
    title: "Smart Automation",
    description: "Automate complex decision-making with confidence using machine learning models",
  },
  {
    icon: Sparkles,
    title: "Natural Language Processing",
    description: "Process unstructured data from emails, documents, and conversations automatically",
  },
  {
    icon: BarChart3,
    title: "Performance Optimization",
    description: "Continuously improve workflow performance with AI-driven recommendations",
  },
  {
    icon: Shield,
    title: "Anomaly Detection",
    description: "Identify unusual patterns and potential security threats in real-time",
  },
];

const useCases = [
  {
    title: "Document Processing",
    description: "Extract data from invoices, contracts, and forms with 99% accuracy",
    improvement: "85% faster processing",
  },
  {
    title: "Customer Service",
    description: "Route inquiries to the right team member based on content and urgency",
    improvement: "60% reduction in response time",
  },
  {
    title: "Approval Workflows",
    description: "Automate approval decisions based on historical patterns and rules",
    improvement: "75% fewer manual reviews",
  },
  {
    title: "Resource Allocation",
    description: "Optimize team assignments based on skills, availability, and workload",
    improvement: "40% increase in productivity",
  },
];

export default function AIOrchestrationPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-purple-50 to-white">
        <div className="container mx-auto px-4 lg:px-6 py-20 lg:py-24">
          <div className="max-w-5xl mx-auto text-center">
            <div className="inline-flex items-center space-x-2 bg-purple-100 text-purple-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              <Brain className="w-4 h-4" />
              <span>AI Orchestration</span>
            </div>

            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Intelligence that learns and
              <span className="block text-primary mt-2">improves your operations</span>
            </h1>

            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Harness the power of AI to optimize every aspect of your business processes. From predictive analytics to intelligent automation, make smarter decisions faster.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/demo">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white">
                  See AI in action
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/resources/ai-guide">
                <Button size="lg" variant="outline">
                  Download AI guide
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Floating AI elements for visual interest */}
        <div className="absolute top-20 left-10 w-20 h-20 bg-purple-200 rounded-full opacity-20 animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-32 h-32 bg-blue-200 rounded-full opacity-20 animate-pulse delay-75"></div>
      </section>

      {/* AI Capabilities Grid */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              AI capabilities that transform your business
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our AI engine works behind the scenes to make your operations smarter and more efficient
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {aiCapabilities.map((capability, index) => {
              const Icon = capability.icon;
              return (
                <div key={index} className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl p-6 hover:shadow-lg transition-all">
                  <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center mb-4 shadow-sm">
                    <Icon className="w-6 h-6 text-purple-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{capability.title}</h3>
                  <p className="text-sm text-gray-600">{capability.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How AI Works Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6">
                  AI that gets smarter with every interaction
                </h2>
                <div className="space-y-6">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 font-semibold">
                      1
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">Learn from your data</h3>
                      <p className="text-gray-600">
                        Our AI analyzes your historical process data to understand patterns and behaviors unique to your organization.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 font-semibold">
                      2
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">Identify opportunities</h3>
                      <p className="text-gray-600">
                        Discover bottlenecks, inefficiencies, and optimization opportunities automatically.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 font-semibold">
                      3
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">Optimize continuously</h3>
                      <p className="text-gray-600">
                        Implement improvements automatically or with your approval, then measure the impact.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 font-semibold">
                      4
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">Scale intelligence</h3>
                      <p className="text-gray-600">
                        Apply learnings across similar processes and teams for organization-wide improvement.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="relative">
                <div className="bg-gradient-to-br from-purple-100 to-blue-100 rounded-2xl p-8">
                  <div className="bg-white rounded-xl shadow-xl p-6">
                    <div className="text-center mb-6">
                      <Cpu className="w-12 h-12 text-purple-600 mx-auto mb-3" />
                      <h3 className="font-semibold text-gray-900">AI Performance Dashboard</h3>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Process Optimization</span>
                          <span className="font-semibold">87%</span>
                        </div>
                        <div className="h-2 bg-gray-200 rounded-full">
                          <div className="h-2 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full" style={{ width: '87%' }}></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Prediction Accuracy</span>
                          <span className="font-semibold">94%</span>
                        </div>
                        <div className="h-2 bg-gray-200 rounded-full">
                          <div className="h-2 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full" style={{ width: '94%' }}></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Automation Rate</span>
                          <span className="font-semibold">76%</span>
                        </div>
                        <div className="h-2 bg-gray-200 rounded-full">
                          <div className="h-2 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full" style={{ width: '76%' }}></div>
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

      {/* Use Cases */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Real-world AI applications
            </h2>
            <p className="text-xl text-gray-600">
              See how AI transforms common business processes
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {useCases.map((useCase, index) => (
              <div key={index} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-all">
                <h3 className="font-semibold text-gray-900 mb-2">{useCase.title}</h3>
                <p className="text-gray-600 mb-4">{useCase.description}</p>
                <div className="flex items-center space-x-2">
                  <Zap className="w-5 h-5 text-green-500" />
                  <span className="text-sm font-semibold text-green-600">{useCase.improvement}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 bg-gradient-to-br from-purple-50 to-blue-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-12">
              The power of AI-driven automation
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {[
                { metric: "3.5x", label: "Faster decisions" },
                { metric: "92%", label: "Accuracy rate" },
                { metric: "60%", label: "Cost reduction" },
                { metric: "24/7", label: "Continuous learning" },
              ].map((item, index) => (
                <div key={index} className="text-center">
                  <div className="text-3xl font-bold text-primary mb-2">{item.metric}</div>
                  <p className="text-sm text-gray-600">{item.label}</p>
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
            Ready to add AI to your operations?
          </h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            Start with a free trial and see how AI can transform your business processes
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
                Request AI demo
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}