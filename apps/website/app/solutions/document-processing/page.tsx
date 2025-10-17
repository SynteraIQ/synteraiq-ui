"use client";

import Link from "next/link";
import { Button } from "@synteraiq/design-system";
import { ArrowRight, FileText, Scan, Search, Database, CheckCircle, TrendingUp, Clock, DollarSign } from "lucide-react";

const documentTypes = [
  "Invoices & Receipts",
  "Contracts & Agreements",
  "Purchase Orders",
  "Tax Documents",
  "Insurance Claims",
  "Medical Records",
  "Legal Documents",
  "HR Forms",
  "Bank Statements",
  "Government Forms",
];

const capabilities = [
  {
    icon: Scan,
    title: "Intelligent Extraction",
    description: "Extract data from any document format with 99.5% accuracy using advanced OCR and AI",
  },
  {
    icon: Search,
    title: "Smart Classification",
    description: "Automatically categorize and route documents based on content and context",
  },
  {
    icon: Database,
    title: "Data Validation",
    description: "Cross-reference extracted data with existing systems for accuracy and completeness",
  },
  {
    icon: FileText,
    title: "Template Learning",
    description: "Learn from new document formats automatically without manual configuration",
  },
];

const benefits = [
  { metric: "85%", label: "Reduction in processing time", icon: Clock },
  { metric: "99.5%", label: "Data extraction accuracy", icon: CheckCircle },
  { metric: "60%", label: "Cost savings on document handling", icon: DollarSign },
  { metric: "100%", label: "Compliance with audit requirements", icon: TrendingUp },
];

const processFlow = [
  { step: "Capture", description: "Receive documents from any source - email, scan, upload, API" },
  { step: "Extract", description: "AI-powered extraction of key data points and metadata" },
  { step: "Validate", description: "Verify accuracy and completeness against business rules" },
  { step: "Process", description: "Route to appropriate workflows and systems" },
  { step: "Archive", description: "Secure storage with full searchability and audit trail" },
];

export default function DocumentProcessingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50 to-white">
        <div className="container mx-auto px-4 lg:px-6 py-20 lg:py-24">
          <div className="max-w-5xl mx-auto text-center">
            <div className="inline-flex items-center space-x-2 bg-indigo-100 text-indigo-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              <FileText className="w-4 h-4" />
              <span>Document Processing</span>
            </div>

            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Turn documents into data,
              <span className="block text-primary mt-2">instantly and accurately</span>
            </h1>

            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Process millions of documents with AI-powered extraction, validation, and routing. Eliminate manual data entry and accelerate your document workflows.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/demo">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white">
                  See document AI in action
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/resources/document-processing-roi">
                <Button size="lg" variant="outline">
                  Calculate your ROI
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Document Types */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Process any document type
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our AI understands and processes documents across all industries and formats
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3 max-w-4xl mx-auto">
            {documentTypes.map((type, index) => (
              <div key={index} className="px-4 py-2 bg-gray-100 rounded-full text-gray-700 font-medium">
                {type}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Powerful document intelligence
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {capabilities.map((capability, index) => {
              const Icon = capability.icon;
              return (
                <div key={index} className="bg-white rounded-xl p-6 border border-gray-200">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Icon className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">{capability.title}</h3>
                      <p className="text-gray-600">{capability.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Process Flow */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                End-to-end document automation
              </h2>
              <p className="text-xl text-gray-600">
                From capture to archive, every step is intelligent and automated
              </p>
            </div>

            <div className="relative">
              <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gray-300 -translate-y-1/2 hidden lg:block"></div>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                {processFlow.map((item, index) => (
                  <div key={index} className="relative">
                    <div className="bg-white rounded-lg p-6 border-2 border-primary shadow-sm">
                      <div className="flex items-center justify-center w-10 h-10 bg-primary text-white rounded-full font-bold mb-4 mx-auto">
                        {index + 1}
                      </div>
                      <h3 className="font-semibold text-gray-900 text-center mb-2">{item.step}</h3>
                      <p className="text-sm text-gray-600 text-center">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 bg-gradient-to-br from-indigo-50 to-blue-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Measurable business impact
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-5xl mx-auto">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <div key={index} className="text-center">
                  <Icon className="w-8 h-8 text-primary mx-auto mb-3" />
                  <div className="text-3xl font-bold text-gray-900 mb-2">{benefit.metric}</div>
                  <p className="text-sm text-gray-600">{benefit.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Trusted by leading organizations
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="font-semibold text-gray-900 mb-3">Financial Services</h3>
                <p className="text-gray-600 mb-4">
                  Process loan applications, KYC documents, and financial statements 10x faster
                </p>
                <p className="text-sm text-primary font-semibold">75% reduction in processing time</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="font-semibold text-gray-900 mb-3">Healthcare</h3>
                <p className="text-gray-600 mb-4">
                  Extract patient data from medical records, insurance claims, and lab reports
                </p>
                <p className="text-sm text-primary font-semibold">99.8% accuracy in data extraction</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="font-semibold text-gray-900 mb-3">Legal</h3>
                <p className="text-gray-600 mb-4">
                  Review contracts, extract clauses, and manage compliance documents
                </p>
                <p className="text-sm text-primary font-semibold">90% faster contract review</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gray-900 text-white">
        <div className="container mx-auto px-4 lg:px-6 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">
            Ready to automate your document processing?
          </h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            See how AI can transform your document workflows in minutes, not months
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
                Talk to an expert
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}