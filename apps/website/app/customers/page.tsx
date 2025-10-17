"use client";

import Link from "next/link";
import { Button } from "@synteraiq/design-system";
import { ArrowRight, Quote, Award, Plane } from "lucide-react";

const featuredStory = {
  company: "GMR Airports",
  industry: "Airport Operations",
  icon: Plane,
  logo: "✈️",
  quote: "SynteraIQ has revolutionized our operations. FieldIQ at Delhi Airport transformed how our engineering teams access SOPs, and now we're expanding to automate critical processes across Hyderabad Airport.",
  author: "GMR Leadership",
  role: "GMR Airports Infrastructure",
  image: "/testimonial-airport.jpg",
  metrics: [
    { label: "Process automation", value: "12+" },
    { label: "Documentation efficiency", value: "+85%" },
    { label: "Operational workflows", value: "100%" },
    { label: "Annual passengers", value: "121M+" }
  ],
  challenge: "GMR Airports, Asia's largest private airport operator managing Delhi and Hyderabad International Airports with over 100 million passengers annually, needed to digitize operations ranging from engineering documentation access to complex workflows like CAPEX approvals, vendor management, and regulatory compliance.",
  solution: "GMR Delhi deployed FieldIQ for engineering teams to access SOPs instantly. GMR Hyderabad is implementing 12+ intelligent playbooks including CAPEX to PR automation, PO tracking, vendor recommendations, utility connection requests, space allocation, correspondence management, and financial process automation.",
  results: [
    "GMR Delhi: 85% faster SOP access for engineering teams via FieldIQ",
    "Automating CAPEX to PR workflow for faster procurement",
    "Streamlining vendor management with AI-powered recommendations",
    "Digitizing space allocation and handover processes",
    "Implementing intelligent correspondence management for regulatory compliance"
  ]
};


export default function CustomerStoriesPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50 to-white">
        <div className="container mx-auto px-4 lg:px-6 py-12 lg:py-16">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
              Customer success story
            </h1>
            <p className="text-xl text-gray-600">
              See how GMR Airports transforms their operations with SynteraIQ
            </p>
          </div>
        </div>
      </section>

      {/* Featured Story */}
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-8">
              <span className="inline-flex items-center space-x-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold">
                <Award className="w-4 h-4" />
                <span>Featured Success Story</span>
              </span>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-8 lg:p-12">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                <div>
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="text-4xl">{featuredStory.logo}</div>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900">{featuredStory.company}</h3>
                      <p className="text-gray-600">{featuredStory.industry}</p>
                    </div>
                  </div>

                  <blockquote className="text-xl text-gray-700 mb-6">
                    <Quote className="w-8 h-8 text-primary/20 mb-2" />
                    "{featuredStory.quote}"
                  </blockquote>

                  <div className="flex items-center space-x-3">
                    <div>
                      <p className="font-semibold text-gray-900">{featuredStory.author}</p>
                      <p className="text-sm text-gray-600">{featuredStory.role}</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {featuredStory.metrics.map((metric, index) => (
                    <div key={index} className="bg-white rounded-xl p-4 text-center">
                      <div className="text-2xl font-bold text-primary mb-1">{metric.value}</div>
                      <p className="text-sm text-gray-600">{metric.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-gray-200">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Challenge</h4>
                    <p className="text-sm text-gray-600">{featuredStory.challenge}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Solution</h4>
                    <p className="text-sm text-gray-600">{featuredStory.solution}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Key Results</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {featuredStory.results.slice(0, 3).map((result, index) => (
                        <li key={index} className="flex items-start">
                          <span className="text-green-500 mr-1">•</span>
                          {result}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* GMR Hyderabad Use Cases Section */}
            <div className="mt-12 bg-white rounded-2xl shadow-lg p-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">
                GMR Hyderabad Airport - 12 Transformative Use Cases
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">1. CAPEX to PR Automation</h4>
                  <p className="text-sm text-gray-600">Streamlining capital expenditure to purchase requisition workflow for faster procurement cycles.</p>
                  <span className="inline-block mt-2 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">SPG</span>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">2. PO Tracker with Alerts</h4>
                  <p className="text-sm text-gray-600">Automated email notifications for Purchase Order expiry dates with centralized tracking interface.</p>
                  <span className="inline-block mt-2 text-xs bg-green-100 text-green-700 px-2 py-1 rounded">P&C</span>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">3. Vendor Recommendations</h4>
                  <p className="text-sm text-gray-600">AI-powered vendor suggestions from ENFA repository based on historical data and project requirements.</p>
                  <span className="inline-block mt-2 text-xs bg-green-100 text-green-700 px-2 py-1 rounded">P&C</span>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">4. UCR Digital Platform</h4>
                  <p className="text-sm text-gray-600">Digitized utility connection requests for power and water services with automated billing and anomaly detection.</p>
                  <span className="inline-block mt-2 text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">P&E</span>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">5. Space Allocation & HOTO</h4>
                  <p className="text-sm text-gray-600">End-to-end automation of space allocation requests and handover/takeover processes with integrated approvals.</p>
                  <span className="inline-block mt-2 text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded">Aero</span>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">6. Correspondence Management</h4>
                  <p className="text-sm text-gray-600">Streamlined handling of regulatory communications with automated query breakdown and multi-level approvals.</p>
                  <span className="inline-block mt-2 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">SPG</span>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">7. AODB Analytics Chatbot</h4>
                  <p className="text-sm text-gray-600">Conversational AI on Airport Operational Database providing visual insights and graphical representations.</p>
                  <span className="inline-block mt-2 text-xs bg-red-100 text-red-700 px-2 py-1 rounded">APOC</span>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">8. Disruption Alerts System</h4>
                  <p className="text-sm text-gray-600">Proactive monitoring and alerting for events that may disrupt airport operations from trusted data sources.</p>
                  <span className="inline-block mt-2 text-xs bg-red-100 text-red-700 px-2 py-1 rounded">APOC</span>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">9. Cash Flow Automation</h4>
                  <p className="text-sm text-gray-600">AI-powered generation of cash flow reports from bank statements with automated categorization.</p>
                  <span className="inline-block mt-2 text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded">Finance</span>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">10. SAP Receivables Automation</h4>
                  <p className="text-sm text-gray-600">Automated payment follow-ups and alerts for receivables older than 15 days with invoice statements.</p>
                  <span className="inline-block mt-2 text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded">Non-Aero</span>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">11. NFA Creation Automation</h4>
                  <p className="text-sm text-gray-600">Automated Note for Approval creation with comparative statements and multi-round price analysis.</p>
                  <span className="inline-block mt-2 text-xs bg-green-100 text-green-700 px-2 py-1 rounded">P&C</span>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">12. TPSP NOC Workflow</h4>
                  <p className="text-sm text-gray-600">Digital platform for third-party service provider onboarding, NOC issuance, billing, and revenue analytics.</p>
                  <span className="inline-block mt-2 text-xs bg-teal-100 text-teal-700 px-2 py-1 rounded">BE</span>
                </div>
              </div>

              <div className="mt-8 text-center">
                <p className="text-gray-600 mb-4">
                  These use cases represent a comprehensive digital transformation initiative at GMR Hyderabad Airport,
                  showcasing SynteraIQ's ability to automate complex airport operations across multiple departments.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* ROI Statistics */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Delivering measurable impact
              </h2>
              <p className="text-lg text-gray-600">
                Aggregate results across all our customers
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-primary mb-2">70%</div>
                <p className="text-gray-600">Average reduction in process time</p>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-primary mb-2">3.5x</div>
                <p className="text-gray-600">Average ROI in first year</p>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-primary mb-2">95%</div>
                <p className="text-gray-600">Customer satisfaction rate</p>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-primary mb-2">$4.2M</div>
                <p className="text-gray-600">Average annual savings</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonial Carousel */}
      <section className="py-20 bg-gradient-to-br from-primary to-primary/80 text-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-4xl mx-auto text-center">
            <Quote className="w-12 h-12 text-white/20 mx-auto mb-6" />
            <blockquote className="text-2xl font-medium mb-6">
              "SynteraIQ isn't just a tool, it's a transformation partner. They understood our complex needs and delivered a solution that exceeded every expectation."
            </blockquote>
            <div>
              <p className="font-semibold">Jennifer Martinez</p>
              <p className="text-sm opacity-90">VP of Digital Transformation, TechCorp</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Ready to write your success story?
          </h2>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
            Join these industry leaders in transforming your operations with intelligent process orchestration
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/demo">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-white">
                See a demo
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" variant="outline">
                Talk to sales
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}