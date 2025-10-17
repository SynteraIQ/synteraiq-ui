"use client";

import Link from "next/link";
import { Button } from "@synteraiq/design-system";
import { ArrowRight, Package, Clock, CheckCircle, TrendingUp, Users, Shield, Zap, BarChart3, AlertCircle } from "lucide-react";

const serviceWorkflow = [
  "Service request initiation",
  "Resource allocation & scheduling",
  "Task execution & tracking",
  "Quality assurance checks",
  "Customer approval & feedback",
  "Billing & invoicing",
  "Performance analytics & reporting"
];

const benefits = [
  { icon: Clock, title: "60% Faster Delivery", description: "Streamline service workflows from request to completion" },
  { icon: TrendingUp, title: "95% SLA Compliance", description: "Meet service level agreements consistently" },
  { icon: Users, title: "85% Customer Satisfaction", description: "Deliver exceptional service experiences" },
  { icon: BarChart3, title: "40% Cost Reduction", description: "Optimize resource utilization and reduce overhead" }
];

export default function ServiceDeliveryPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-green-50 to-white">
        <div className="container mx-auto px-4 lg:px-6 py-20 lg:py-24">
          <div className="max-w-5xl mx-auto text-center">
            <div className="inline-flex items-center space-x-2 bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              <Package className="w-4 h-4" />
              <span>Service Delivery</span>
            </div>

            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Orchestrate service delivery with
              <span className="block text-primary mt-2">precision and intelligence</span>
            </h1>

            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Transform complex service operations into streamlined workflows that adapt to each customer's needs while maintaining quality and compliance.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/demo">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white">
                  See service delivery in action
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/resources/service-excellence">
                <Button size="lg" variant="outline">
                  Download service excellence guide
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* The Challenge */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6">
                  The service delivery challenge
                </h2>
                <div className="space-y-4">
                  <p className="text-gray-600">
                    Modern service delivery demands coordination across teams, systems, and processes. Organizations struggle with:
                  </p>
                  <ul className="space-y-3">
                    <li className="flex items-start space-x-3">
                      <span className="text-red-500">✕</span>
                      <span className="text-gray-700">Fragmented workflows across multiple departments</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <span className="text-red-500">✕</span>
                      <span className="text-gray-700">Manual handoffs causing delays and errors</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <span className="text-red-500">✕</span>
                      <span className="text-gray-700">Limited visibility into service status and bottlenecks</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <span className="text-red-500">✕</span>
                      <span className="text-gray-700">Inconsistent service quality and customer experiences</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <span className="text-red-500">✕</span>
                      <span className="text-gray-700">Difficulty meeting SLAs and compliance requirements</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-8">
                <h3 className="font-semibold text-gray-900 mb-4">Industry Impact</h3>
                <div className="space-y-4">
                  <div>
                    <div className="text-2xl font-bold text-gray-900">71%</div>
                    <p className="text-sm text-gray-600">of service organizations miss SLA targets regularly</p>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">45%</div>
                    <p className="text-sm text-gray-600">of service time wasted on manual coordination</p>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">$62B</div>
                    <p className="text-sm text-gray-600">annual losses due to poor service delivery</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* The Solution */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              End-to-end service orchestration
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Automate and optimize every step of your service delivery lifecycle with intelligent playbooks
            </p>
          </div>

          <div className="max-w-5xl mx-auto">
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h3 className="font-semibold text-gray-900 mb-6">Service Delivery Workflow</h3>
              <div className="space-y-4">
                {serviceWorkflow.map((step, index) => (
                  <div key={index} className="flex items-center space-x-4">
                    <div className="flex-shrink-0 w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-semibold">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <div className="h-12 bg-gray-50 rounded-lg flex items-center px-4">
                        <span className="text-gray-700">{step}</span>
                      </div>
                    </div>
                    <CheckCircle className="w-6 h-6 text-green-500" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Deliver exceptional service, every time
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <div key={index} className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
                    <Icon className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{benefit.title}</h3>
                  <p className="text-sm text-gray-600">{benefit.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-gradient-to-br from-green-50 to-blue-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Powerful capabilities for service excellence
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  title: "Dynamic Resource Allocation",
                  description: "Automatically assign the right resources based on skills, availability, and workload",
                },
                {
                  title: "Real-Time Service Tracking",
                  description: "Monitor service progress with live dashboards and proactive alerts",
                },
                {
                  title: "Intelligent Routing",
                  description: "Route requests to optimal teams based on expertise and capacity",
                },
                {
                  title: "SLA Management",
                  description: "Track and enforce service level agreements with automated escalations",
                },
                {
                  title: "Quality Assurance",
                  description: "Built-in checkpoints and approvals to maintain service standards",
                },
                {
                  title: "Performance Analytics",
                  description: "Comprehensive insights to continuously improve service delivery",
                },
              ].map((feature, index) => (
                <div key={index} className="bg-white rounded-xl p-6">
                  <Zap className="w-8 h-8 text-primary mb-3" />
                  <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-sm text-gray-600">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Service delivery across industries
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="font-semibold text-gray-900 mb-3">Professional Services</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Client engagement management</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Project delivery tracking</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Resource optimization</span>
                  </li>
                </ul>
              </div>

              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="font-semibold text-gray-900 mb-3">Field Services</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Work order management</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Technician dispatch</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Mobile workforce coordination</span>
                  </li>
                </ul>
              </div>

              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="font-semibold text-gray-900 mb-3">IT Service Management</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Incident resolution workflows</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Change management processes</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Service desk automation</span>
                  </li>
                </ul>
              </div>

              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="font-semibold text-gray-900 mb-3">Healthcare Services</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Patient care coordination</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Appointment scheduling</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Treatment workflow management</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Success Story */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-4xl mx-auto">
            <div className="bg-gradient-to-r from-green-600 to-blue-600 rounded-xl p-8 text-white">
              <h3 className="text-2xl font-bold mb-4">Success Story</h3>
              <blockquote className="text-lg mb-6">
                "SynteraIQ helped us transform our service delivery operations. We've reduced service completion time by 60% while improving customer satisfaction scores by 35%. The ROI was evident within the first quarter."
              </blockquote>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">Michael Chen</p>
                  <p className="text-sm opacity-90">COO, GlobalTech Services</p>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold">3.5x</div>
                  <p className="text-sm opacity-90">productivity increase</p>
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
            Ready to revolutionize your service delivery?
          </h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            Discover how intelligent orchestration can transform your service operations
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/demo">
              <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100">
                Request a demo
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" className="bg-transparent border-2 border-white text-white hover:bg-white/10">
                Talk to our team
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}