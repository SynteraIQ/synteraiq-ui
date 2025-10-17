"use client";

import Link from "next/link";
import { Button } from "@synteraiq/design-system";
import { ArrowRight, Users, Zap, Target, Lightbulb, Rocket, Building2, Award } from "lucide-react";

const founders = [
  {
    name: "Srinivas Rao",
    role: "CEO & Founder",
    bio: "Former VP at Harness.io, where he was instrumental in scaling the product from inception to $90M+ ARR. As a founding engineer and VP of Product & Engineering at Harness, Srinivas helped build their flagship Continuous Delivery platform and transform it into a multi-product enterprise SaaS platform.",
    expertise: "Product Strategy, Enterprise SaaS, DevOps"
  },
  {
    name: "Raju",
    role: "Product & Engineering Lead",
    bio: "Leading product vision and engineering excellence at SynteraIQ. Brings deep expertise in building scalable enterprise platforms and AI-powered automation solutions.",
    expertise: "Platform Architecture, AI/ML, DevOps"
  },
  {
    name: "Vivek",
    role: "Product & Engineering Lead",
    bio: "Co-leading product and engineering initiatives with a focus on customer success and platform reliability. Expert in building robust, enterprise-grade solutions.",
    expertise: "Engineering Leadership, Product Development"
  },
  {
    name: "Dimitrios",
    role: "AI Engineer",
    bio: "Architecting the AI backbone of SynteraIQ's intelligent automation platform. Specializes in natural language processing and machine learning systems for enterprise workflows.",
    expertise: "Machine Learning, NLP, AI Systems"
  },
  {
    name: "Gabriel",
    role: "Frontend Engineer",
    bio: "Crafting intuitive and powerful user experiences that make complex automation simple. Expert in modern frontend technologies and user-centric design.",
    expertise: "React, TypeScript, UI/UX"
  },
  {
    name: "John",
    role: "Backend Engineer",
    bio: "Building the robust, scalable backend infrastructure that powers SynteraIQ's enterprise operations. Specialist in distributed systems and high-performance computing.",
    expertise: "Distributed Systems, Cloud Architecture, APIs"
  }
];

const values = [
  {
    icon: Target,
    title: "Customer Obsession",
    description: "We're relentlessly focused on solving real customer problems and delivering measurable business value."
  },
  {
    icon: Lightbulb,
    title: "Innovation First",
    description: "We push the boundaries of what's possible with AI and automation to transform how enterprises operate."
  },
  {
    icon: Users,
    title: "Collaborative Excellence",
    description: "We believe in the power of teamwork and partnership, both internally and with our customers."
  },
  {
    icon: Rocket,
    title: "Speed & Quality",
    description: "We move fast without compromising on quality, delivering enterprise-grade solutions at startup speed."
  }
];

const milestones = [
  {
    year: "2025",
    title: "Company Founded",
    description: "SynteraIQ founded with a mission to revolutionize enterprise process automation"
  },
  {
    year: "2025",
    title: "GMR Airports Partnership",
    description: "Deployed FieldIQ at GMR Delhi and launched 12+ use cases at GMR Hyderabad"
  },
  {
    year: "2025",
    title: "Platform Launch",
    description: "Released intelligent playbooks platform with AI-powered orchestration"
  }
];

const stats = [
  { value: "2025", label: "Founded" },
  { value: "6", label: "Founding Team" },
  { value: "12+", label: "Enterprise Use Cases" },
  { value: "121M+", label: "Passengers Served" }
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50 to-white">
        <div className="container mx-auto px-4 lg:px-6 py-20 lg:py-24">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Transforming enterprise operations with
              <span className="block text-primary mt-2">AI-powered automation</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Founded in 2025 by a team of enterprise software veterans, SynteraIQ is on a mission to help organizations
              deploy AI agents that autonomously orchestrate complex processes.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white border-b">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto text-center">
            {stats.map((stat, index) => (
              <div key={index}>
                <div className="text-3xl font-bold text-primary mb-2">{stat.value}</div>
                <p className="text-sm text-gray-600">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6">
                  Our Story
                </h2>
                <p className="text-gray-600 mb-4">
                  SynteraIQ was born from a simple observation: enterprises struggle with complex, manual processes that drain resources
                  and slow innovation. Our founder, Srinivas Rao, experienced this firsthand while scaling Harness.io from startup to
                  enterprise success.
                </p>
                <p className="text-gray-600 mb-4">
                  Having helped build and scale Harness's Continuous Delivery platform from $0 to $90M+ ARR as VP of Product & Engineering,
                  Srinivas saw an opportunity to apply similar automation principles beyond DevOps—to every enterprise process.
                </p>
                <p className="text-gray-600">
                  In 2025, he assembled a world-class team of engineers and AI experts to build SynteraIQ: an agentic automation platform
                  that deploys intelligent AI agents across operations, finance, engineering, and beyond. Today, we're already transforming
                  operations at leading enterprises like GMR Airports.
                </p>
              </div>
              <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-8">
                <div className="text-center">
                  <div className="text-6xl font-bold text-primary mb-2">2025</div>
                  <p className="text-xl text-gray-700 font-semibold mb-6">Founded</p>

                  <div className="space-y-4">
                    <div>
                      <div className="text-3xl font-bold text-gray-900">6</div>
                      <p className="text-sm text-gray-600">Founding team members</p>
                    </div>
                    <div>
                      <div className="text-3xl font-bold text-gray-900">12+</div>
                      <p className="text-sm text-gray-600">Enterprise use cases deployed</p>
                    </div>
                    <div>
                      <div className="text-3xl font-bold text-gray-900">121M+</div>
                      <p className="text-sm text-gray-600">Passengers served by our customers</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Leadership Team */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Our Founding Team
              </h2>
              <p className="text-lg text-gray-600">
                Enterprise software veterans united by a shared vision
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {founders.map((founder, index) => (
                <div key={index} className="bg-white rounded-xl p-6 hover:shadow-lg transition-shadow">
                  <div className="mb-4">
                    <div className="w-20 h-20 bg-gradient-to-br from-primary to-primary/80 rounded-full flex items-center justify-center text-white text-2xl font-bold mb-4">
                      {founder.name.split(' ')[0][0]}
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">{founder.name}</h3>
                    <p className="text-sm text-primary font-semibold">{founder.role}</p>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">{founder.bio}</p>
                  <div className="border-t pt-3">
                    <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-1">Expertise</p>
                    <p className="text-xs text-gray-600">{founder.expertise}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Our Values
              </h2>
              <p className="text-lg text-gray-600">
                The principles that guide everything we do
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {values.map((value, index) => {
                const Icon = value.icon;
                return (
                  <div key={index} className="text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
                      <Icon className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">{value.title}</h3>
                    <p className="text-sm text-gray-600">{value.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white rounded-2xl p-8">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg mb-4">
                  <Target className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Our Mission</h3>
                <p className="text-gray-600">
                  To empower enterprises with AI agents that autonomously transform complex processes into seamless workflows,
                  enabling organizations to operate at the speed of innovation while maintaining compliance and control.
                </p>
              </div>

              <div className="bg-white rounded-2xl p-8">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg mb-4">
                  <Rocket className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Our Vision</h3>
                <p className="text-gray-600">
                  To be the global leader in agentic process automation, where every organization can deploy intelligent AI agents
                  to eliminate manual work, accelerate decision-making, and unlock human potential for strategic innovation.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Journey Timeline */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Our Journey
              </h2>
            </div>

            <div className="relative">
              <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-0.5 bg-gray-200"></div>
              {milestones.map((milestone, index) => (
                <div key={index} className={`relative flex items-center mb-12 ${index % 2 === 0 ? 'flex-row' : 'flex-row-reverse'}`}>
                  <div className="w-1/2"></div>
                  <div className="absolute left-1/2 transform -translate-x-1/2 w-4 h-4 bg-primary rounded-full border-4 border-white"></div>
                  <div className={`w-1/2 ${index % 2 === 0 ? 'pr-8 text-right' : 'pl-8'}`}>
                    <div className="bg-gray-50 rounded-xl p-6 inline-block">
                      <p className="text-sm text-primary font-semibold mb-1">{milestone.year}</p>
                      <h3 className="font-bold text-gray-900 mb-2">{milestone.title}</h3>
                      <p className="text-sm text-gray-600">{milestone.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why SynteraIQ */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Why Choose SynteraIQ
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <Award className="w-12 h-12 text-primary mx-auto mb-4" />
                <h3 className="font-semibold text-gray-900 mb-2">Enterprise DNA</h3>
                <p className="text-sm text-gray-600">
                  Built by a team that's scaled enterprise software from startup to unicorn, we understand what it takes to succeed.
                </p>
              </div>
              <div className="text-center">
                <Zap className="w-12 h-12 text-primary mx-auto mb-4" />
                <h3 className="font-semibold text-gray-900 mb-2">Proven Technology</h3>
                <p className="text-sm text-gray-600">
                  Our platform is already transforming operations at leading enterprises like GMR Airports.
                </p>
              </div>
              <div className="text-center">
                <Building2 className="w-12 h-12 text-primary mx-auto mb-4" />
                <h3 className="font-semibold text-gray-900 mb-2">Partner Approach</h3>
                <p className="text-sm text-gray-600">
                  We're not just a vendor—we're a partner invested in your long-term success.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gray-900 text-white">
        <div className="container mx-auto px-4 lg:px-6 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">
            Join us in transforming enterprise operations
          </h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            Whether you're a customer looking to automate or talent looking to make an impact, we'd love to hear from you.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/contact">
              <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100">
                Get in Touch
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/demo">
              <Button size="lg" className="bg-transparent border-2 border-white text-white hover:bg-white/10">
                See Platform Demo
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
