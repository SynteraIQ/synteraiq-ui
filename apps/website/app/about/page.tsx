"use client";

import Link from "next/link";
import { Button } from "@synteraiq/design-system";
import { ArrowRight, Users, Target, Award, Globe, Heart, Zap } from "lucide-react";

const values = [
  {
    icon: Users,
    title: "People First, Always",
    description: "We believe technology should empower people, not replace them. Every feature we build starts with understanding human needs.",
  },
  {
    icon: Zap,
    title: "AI That Empowers",
    description: "We harness the power of AI to augment human capabilities, making teams more productive and processes more intelligent.",
  },
  {
    icon: Target,
    title: "Clarity Over Complexity",
    description: "Enterprise software doesn't have to be complicated. We obsess over making powerful capabilities simple to use.",
  },
  {
    icon: Heart,
    title: "Customer Success",
    description: "Your success is our success. We measure ourselves by the impact we create for our customers.",
  },
];

const stats = [
  { value: "2019", label: "Founded" },
  { value: "500+", label: "Customers" },
  { value: "50M+", label: "Workflows Automated" },
  { value: "150+", label: "Team Members" },
];

const leadership = [
  {
    name: "Alex Thompson",
    role: "CEO & Co-founder",
    bio: "Former VP Engineering at Microsoft, 15+ years building enterprise software",
  },
  {
    name: "Sarah Chen",
    role: "CTO & Co-founder",
    bio: "Former Principal Engineer at Google, AI/ML expert with 3 patents",
  },
  {
    name: "Michael Rodriguez",
    role: "VP of Product",
    bio: "Former Product Lead at Salesforce, expert in workflow automation",
  },
  {
    name: "Jennifer Park",
    role: "VP of Customer Success",
    bio: "Former Director at HubSpot, passionate about customer experience",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50 to-white">
        <div className="container mx-auto px-4 lg:px-6 py-20 lg:py-24">
          <div className="max-w-5xl mx-auto text-center">
            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              We're building the future of
              <span className="block text-primary mt-2">intelligent automation</span>
            </h1>

            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              SynteraIQ was founded with a simple mission: make enterprise automation accessible, intelligent, and human-centered. We believe every organization deserves tools that amplify their teams' capabilities.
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
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Our Story</h2>

            <div className="prose prose-lg mx-auto text-gray-600">
              <p className="mb-6">
                In 2019, our founders Alex and Sarah were working at different tech giants when they realized a common problem:
                enterprise automation was broken. Companies were spending millions on complex solutions that took years to implement
                and still left employees drowning in manual work.
              </p>

              <p className="mb-6">
                They envisioned something different - a platform that could orchestrate intelligent playbooks across any business
                process, adapting and learning as it goes. A solution that puts people first, using AI to augment human capabilities
                rather than replace them.
              </p>

              <p className="mb-6">
                Today, SynteraIQ powers automation for hundreds of enterprises worldwide, from Fortune 500 companies to fast-growing
                startups. Our intelligent playbook orchestration platform has automated over 50 million workflows, saving our customers
                millions of hours and billions in operational costs.
              </p>

              <p>
                But we're just getting started. As we look to the future, we see endless possibilities to make work more meaningful,
                processes more intelligent, and businesses more human.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Values</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              These principles guide everything we do
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {values.map((value, index) => {
              const Icon = value.icon;
              return (
                <div key={index} className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">{value.title}</h3>
                    <p className="text-gray-600">{value.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Leadership */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Leadership Team</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Led by experienced operators who've built enterprise software at scale
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {leadership.map((person, index) => (
              <div key={index} className="text-center">
                <div className="w-32 h-32 bg-gray-300 rounded-full mx-auto mb-4"></div>
                <h3 className="font-semibold text-gray-900">{person.name}</h3>
                <p className="text-sm text-primary mb-2">{person.role}</p>
                <p className="text-sm text-gray-600">{person.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Investors */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Backed by Industry Leaders</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Trusted by top-tier investors who believe in our vision
            </p>
          </div>

          <div className="flex flex-wrap justify-center items-center gap-12 opacity-60">
            <div className="text-2xl font-bold text-gray-400">Sequoia</div>
            <div className="text-2xl font-bold text-gray-400">Andreessen Horowitz</div>
            <div className="text-2xl font-bold text-gray-400">Accel</div>
            <div className="text-2xl font-bold text-gray-400">Index Ventures</div>
          </div>
        </div>
      </section>

      {/* Join Us CTA */}
      <section className="py-20 bg-gradient-to-r from-primary to-blue-700 text-white">
        <div className="container mx-auto px-4 lg:px-6 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">
            Join us on our mission
          </h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            We're always looking for talented people who share our vision
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/careers">
              <Button size="lg" className="bg-white text-primary hover:bg-gray-100">
                View open positions
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" className="bg-transparent border-2 border-white text-white hover:bg-white/10">
                Get in touch
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}