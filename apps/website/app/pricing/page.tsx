"use client";

import Link from "next/link";
import { Button } from "@synteraiq/design-system";
import { Check, X, ArrowRight, HelpCircle, Zap, Shield, Building2 } from "lucide-react";
import { useState } from "react";

const plans = [
  {
    name: "Starter",
    icon: Zap,
    description: "Perfect for small teams getting started with automation",
    price: "$499",
    period: "/month",
    features: [
      { name: "Up to 10 playbooks", included: true },
      { name: "5 team members", included: true },
      { name: "Basic workflow automation", included: true },
      { name: "Email & chat support", included: true },
      { name: "Standard integrations", included: true },
      { name: "Community templates", included: true },
      { name: "Basic analytics", included: true },
      { name: "SSL encryption", included: true },
      { name: "AI optimization", included: false },
      { name: "Custom playbooks", included: false },
      { name: "Advanced security", included: false },
      { name: "Dedicated support", included: false },
    ],
    cta: "Start free trial",
    highlighted: false,
  },
  {
    name: "Professional",
    icon: Shield,
    description: "Advanced features for growing organizations",
    price: "$1,999",
    period: "/month",
    features: [
      { name: "Unlimited playbooks", included: true },
      { name: "25 team members", included: true },
      { name: "Advanced workflow automation", included: true },
      { name: "Priority email & chat support", included: true },
      { name: "1000+ integrations", included: true },
      { name: "Custom templates", included: true },
      { name: "Advanced analytics & reporting", included: true },
      { name: "SSL encryption", included: true },
      { name: "AI optimization", included: true },
      { name: "Custom playbooks", included: true },
      { name: "SSO & 2FA", included: true },
      { name: "Dedicated support", included: false },
    ],
    cta: "Start free trial",
    highlighted: true,
    badge: "Most Popular",
  },
  {
    name: "Enterprise",
    icon: Building2,
    description: "Complete platform with enterprise-grade capabilities",
    price: "Custom",
    period: "",
    features: [
      { name: "Unlimited everything", included: true },
      { name: "Unlimited team members", included: true },
      { name: "Enterprise workflow automation", included: true },
      { name: "24/7 dedicated support", included: true },
      { name: "All integrations + custom", included: true },
      { name: "White-label options", included: true },
      { name: "Custom analytics & BI", included: true },
      { name: "Advanced encryption", included: true },
      { name: "AI optimization", included: true },
      { name: "Custom playbooks", included: true },
      { name: "Advanced security & compliance", included: true },
      { name: "Dedicated success manager", included: true },
    ],
    cta: "Contact sales",
    highlighted: false,
  },
];

const addOns = [
  {
    name: "Additional Users",
    price: "$25/user/month",
    description: "Add more team members beyond plan limits",
  },
  {
    name: "White Label",
    price: "$500/month",
    description: "Remove SynteraIQ branding and use your own",
  },
  {
    name: "Premium Support",
    price: "$999/month",
    description: "24/7 phone support with 1-hour SLA",
  },
  {
    name: "Custom Training",
    price: "Contact us",
    description: "Personalized onboarding and training for your team",
  },
];

const faqs = [
  {
    question: "Can I change plans at any time?",
    answer: "Yes, you can upgrade or downgrade your plan at any time. Changes take effect at the next billing cycle.",
  },
  {
    question: "What payment methods do you accept?",
    answer: "We accept all major credit cards, ACH transfers, and wire transfers for enterprise accounts.",
  },
  {
    question: "Is there a free trial?",
    answer: "Yes, all plans come with a 14-day free trial. No credit card required to start.",
  },
  {
    question: "What happens to my data if I cancel?",
    answer: "Your data remains accessible for 30 days after cancellation, and we provide full data export capabilities.",
  },
  {
    question: "Do you offer discounts for nonprofits?",
    answer: "Yes, we offer special pricing for qualified nonprofit organizations. Contact our sales team for details.",
  },
];

export default function PricingPage() {
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "annual">("monthly");
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto px-4 lg:px-6 py-20 lg:py-24">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Simple, transparent pricing
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Choose the perfect plan for your team. All plans include a 14-day free trial.
            </p>

            {/* Billing Toggle */}
            <div className="inline-flex items-center bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setBillingPeriod("monthly")}
                className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${
                  billingPeriod === "monthly"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Monthly billing
              </button>
              <button
                onClick={() => setBillingPeriod("annual")}
                className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${
                  billingPeriod === "annual"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Annual billing
                <span className="ml-2 text-xs text-green-600 font-semibold">Save 20%</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {plans.map((plan, index) => {
              const Icon = plan.icon;
              const price = billingPeriod === "annual" && plan.price !== "Custom"
                ? `$${Math.floor(parseInt(plan.price.replace('$', '').replace(',', '')) * 0.8).toLocaleString()}`
                : plan.price;

              return (
                <div
                  key={index}
                  className={`relative rounded-2xl ${
                    plan.highlighted
                      ? "border-2 border-primary shadow-xl"
                      : "border border-gray-200"
                  } bg-white p-8`}
                >
                  {plan.badge && (
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                      <span className="bg-primary text-white text-sm font-semibold px-4 py-1 rounded-full">
                        {plan.badge}
                      </span>
                    </div>
                  )}

                  <div className="text-center mb-6">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg mb-4">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                    <p className="text-sm text-gray-600 mb-4">{plan.description}</p>
                    <div className="flex items-baseline justify-center">
                      <span className="text-4xl font-bold text-gray-900">{price}</span>
                      {plan.period && (
                        <span className="text-gray-600 ml-1">{plan.period}</span>
                      )}
                    </div>
                    {billingPeriod === "annual" && plan.price !== "Custom" && (
                      <p className="text-sm text-green-600 mt-1">
                        Billed annually
                      </p>
                    )}
                  </div>

                  <Link href={plan.name === "Enterprise" ? "/contact" : "/signup"}>
                    <Button
                      className={`w-full mb-6 ${
                        plan.highlighted
                          ? "bg-primary hover:bg-primary/90 text-white"
                          : "bg-gray-900 hover:bg-gray-800 text-white"
                      }`}
                    >
                      {plan.cta}
                    </Button>
                  </Link>

                  <div className="space-y-3">
                    {plan.features.map((feature, featureIndex) => (
                      <div key={featureIndex} className="flex items-start space-x-3">
                        {feature.included ? (
                          <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                        ) : (
                          <X className="w-5 h-5 text-gray-300 flex-shrink-0" />
                        )}
                        <span className={`text-sm ${feature.included ? "text-gray-700" : "text-gray-400"}`}>
                          {feature.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Add-ons Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Power up with add-ons
              </h2>
              <p className="text-lg text-gray-600">
                Enhance your plan with additional features and services
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {addOns.map((addon, index) => (
                <div key={index} className="bg-white rounded-xl border border-gray-200 p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">{addon.name}</h3>
                      <p className="text-sm text-gray-600">{addon.description}</p>
                    </div>
                    <span className="text-primary font-semibold whitespace-nowrap ml-4">
                      {addon.price}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQs Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Frequently asked questions
              </h2>
              <p className="text-lg text-gray-600">
                Everything you need to know about our pricing
              </p>
            </div>

            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <div key={index} className="border border-gray-200 rounded-lg">
                  <button
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                    className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
                  >
                    <span className="font-medium text-gray-900">{faq.question}</span>
                    <HelpCircle className={`w-5 h-5 text-gray-400 transition-transform ${
                      openFaq === index ? "rotate-180" : ""
                    }`} />
                  </button>
                  {openFaq === index && (
                    <div className="px-6 pb-4">
                      <p className="text-gray-600">{faq.answer}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-12 text-center">
              <p className="text-gray-600 mb-4">
                Still have questions?
              </p>
              <Link href="/contact">
                <Button variant="outline">
                  Contact our sales team
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-primary to-primary/80 text-white">
        <div className="container mx-auto px-4 lg:px-6 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">
            Start your free trial today
          </h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            No credit card required. Get started in minutes and see the impact immediately.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup">
              <Button size="lg" className="bg-white text-primary hover:bg-gray-100">
                Start free trial
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/demo">
              <Button size="lg" className="bg-transparent border-2 border-white text-white hover:bg-white/10">
                Schedule a demo
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}