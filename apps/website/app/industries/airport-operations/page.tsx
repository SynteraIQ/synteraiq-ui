"use client";

import Link from "next/link";
import { Button } from "@synteraiq/design-system";
import { ArrowRight, Plane, Clock, Shield, Users, BarChart3, AlertCircle, CheckCircle, Zap, Globe } from "lucide-react";

const useCases = [
  {
    title: "Gate Management & Turnaround",
    description: "Orchestrate complex gate assignments, aircraft turnaround processes, and ground handling operations",
    benefits: ["30% faster turnaround times", "Reduced gate conflicts", "Optimized resource allocation"]
  },
  {
    title: "Baggage Handling Systems",
    description: "Automate baggage routing, tracking, and reconciliation across multiple terminals and airlines",
    benefits: ["99.5% tracking accuracy", "50% fewer mishandled bags", "Real-time passenger updates"]
  },
  {
    title: "Security & Compliance",
    description: "Manage TSA compliance, security protocols, and regulatory reporting with automated workflows",
    benefits: ["100% audit compliance", "Automated incident reporting", "Proactive risk management"]
  },
  {
    title: "Passenger Flow Management",
    description: "Optimize check-in, security screening, and boarding processes with intelligent queue management",
    benefits: ["40% reduction in wait times", "Enhanced passenger experience", "Dynamic resource allocation"]
  }
];

const metrics = [
  { value: "45%", label: "Reduction in aircraft turnaround time" },
  { value: "60%", label: "Improvement in on-time performance" },
  { value: "35%", label: "Decrease in operational costs" },
  { value: "90%", label: "Passenger satisfaction increase" }
];

const challenges = [
  "Complex multi-stakeholder coordination between airlines, ground handlers, and authorities",
  "Real-time decision making with constantly changing flight schedules",
  "Stringent regulatory compliance and safety requirements",
  "Legacy system integration across different airport systems",
  "Managing peak traffic periods and irregular operations",
  "Resource optimization across gates, staff, and equipment"
];

export default function AirportOperationsPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50 via-white to-white">
        <div className="container mx-auto px-4 lg:px-6 py-20 lg:py-24">
          <div className="max-w-5xl mx-auto text-center">
            <div className="inline-flex items-center space-x-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              <Plane className="w-4 h-4" />
              <span>Airport Operations</span>
            </div>

            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Orchestrate airport operations with
              <span className="block text-primary mt-2">intelligent automation</span>
            </h1>

            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Transform complex airport operations into seamless, coordinated workflows that improve on-time performance, enhance passenger experience, and ensure regulatory compliance.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/demo">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white">
                  See airport solutions demo
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/resources/airport-playbook">
                <Button size="lg" variant="outline">
                  Download airport playbook
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-20 right-10 w-72 h-72 bg-blue-100 rounded-full opacity-20 blur-3xl" />
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-primary/20 rounded-full opacity-20 blur-3xl" />
      </section>

      {/* Industry Challenges */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                The complexity of modern airport operations
              </h2>
              <p className="text-xl text-gray-600">
                Airports face unprecedented operational challenges in today's aviation environment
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
              <h3 className="font-semibold text-gray-900 mb-4">Industry Statistics</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <div className="text-2xl font-bold text-gray-900">$35B</div>
                  <p className="text-sm text-gray-600">Annual losses due to flight delays globally</p>
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">25M</div>
                  <p className="text-sm text-gray-600">Bags mishandled annually worldwide</p>
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">67%</div>
                  <p className="text-sm text-gray-600">Of delays caused by airline operations</p>
                </div>
              </div>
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
                Transform every aspect of airport operations
              </h2>
              <p className="text-xl text-gray-600">
                Intelligent playbooks for critical airport processes
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {useCases.map((useCase, index) => (
                <div key={index} className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">{useCase.title}</h3>
                  <p className="text-gray-600 mb-4">{useCase.description}</p>
                  <ul className="space-y-2">
                    {useCase.benefits.map((benefit, idx) => (
                      <li key={idx} className="flex items-center text-sm">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                        <span className="text-gray-700">{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Solution Features */}
      <section className="py-20 bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Purpose-built for airport operations
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: Globe,
                  title: "Multi-Stakeholder Orchestration",
                  description: "Coordinate airlines, handlers, authorities, and vendors in real-time"
                },
                {
                  icon: Zap,
                  title: "Real-Time Decision Engine",
                  description: "Make instant decisions based on flight changes and operational events"
                },
                {
                  icon: Shield,
                  title: "Regulatory Compliance",
                  description: "Built-in TSA, FAA, and international aviation compliance"
                },
                {
                  icon: BarChart3,
                  title: "Predictive Analytics",
                  description: "Forecast delays and optimize resource allocation proactively"
                },
                {
                  icon: Users,
                  title: "Passenger Experience",
                  description: "Enhance passenger flow and reduce wait times intelligently"
                },
                {
                  icon: Clock,
                  title: "Turnaround Optimization",
                  description: "Minimize ground time while ensuring safety and quality"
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

      {/* Metrics */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Proven results at leading airports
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

            <div className="mt-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-8 text-white">
              <h3 className="text-2xl font-bold mb-4">Customer Success Story</h3>
              <blockquote className="text-lg mb-6">
                "SynteraIQ transformed our gate operations and turnaround processes. We've reduced our average turnaround time by 45% and improved our on-time departure rate to 92%. The ROI was evident within the first quarter of implementation."
              </blockquote>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">Robert Johnson</p>
                  <p className="text-sm opacity-90">VP of Operations, International Hub Airport</p>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold">$12M</div>
                  <p className="text-sm opacity-90">Annual savings</p>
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
                Seamless integration with airport systems
              </h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                "AODB Systems",
                "Baggage Handling",
                "Flight Information",
                "Gate Management",
                "Ground Support",
                "Security Systems",
                "Weather Services",
                "Airline DCS"
              ].map((system, index) => (
                <div key={index} className="bg-white rounded-lg p-4 text-center">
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
            Ready to transform your airport operations?
          </h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            See how intelligent orchestration can revolutionize your airport's efficiency and passenger experience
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
                Talk to aviation experts
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}