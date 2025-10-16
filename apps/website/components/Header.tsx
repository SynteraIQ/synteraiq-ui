"use client";

import Link from "next/link";
import { Button } from "@synteraiq/design-system";
import { ChevronDown, Menu, X, Play } from "lucide-react";
import { useState } from "react";
import { usePathname } from "next/navigation";

const navigation = {
  product: {
    name: "Product",
    items: [
      { name: "Product Overview", href: "/product" },
      { name: "Intelligent Playbooks", href: "/product/playbooks" },
      { name: "Workflow Builder", href: "/product/workflow-builder" },
      { name: "AI Orchestration", href: "/product/ai-orchestration" },
      { name: "Integration Hub", href: "/product/integrations" },
      { name: "Security & Compliance", href: "/product/security" },
    ],
  },
  solutions: {
    name: "Solutions",
    dropdown: true,
    sections: [
      {
        title: "By Playbook",
        items: [
          { name: "Customer Onboarding", href: "/solutions/customer-onboarding" },
          { name: "Document Processing", href: "/solutions/document-processing" },
          { name: "Service Delivery", href: "/solutions/service-delivery" },
          { name: "Compliance Management", href: "/solutions/compliance" },
        ],
      },
      {
        title: "By Industry",
        items: [
          { name: "Financial Services", href: "/industries/financial-services" },
          { name: "Healthcare", href: "/industries/healthcare" },
          { name: "Manufacturing", href: "/industries/manufacturing" },
          { name: "Government", href: "/industries/government" },
        ],
      },
    ],
  },
  resources: {
    name: "Resources",
    items: [
      { name: "Resource Center", href: "/resources" },
      { name: "Customer Stories", href: "/customers" },
      { name: "Blog", href: "/blog" },
      { name: "Documentation", href: "/docs" },
    ],
  },
  company: {
    name: "Company",
    items: [
      { name: "About Us", href: "/about" },
      { name: "Contact Sales", href: "/contact" },
    ],
  },
  pricing: {
    name: "Pricing",
    href: "/pricing",
  },
};

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const pathname = usePathname();

  return (
    <header className="fixed top-0 w-full z-50 bg-white/95 backdrop-blur-lg border-b border-gray-100">
      <div className="container mx-auto px-4 lg:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Play className="w-4 h-4 text-white fill-white" />
              </div>
              <span className="text-xl font-semibold text-gray-900">SynteraIQ</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-1">
            {/* Product Dropdown */}
            <div className="relative">
              <button
                className="flex items-center space-x-1 px-4 py-2 text-sm font-medium text-gray-700 hover:text-primary rounded-lg hover:bg-gray-50 transition-colors"
                onMouseEnter={() => setOpenDropdown("product")}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <span>{navigation.product.name}</span>
                <ChevronDown className="w-4 h-4" />
              </button>
              {openDropdown === "product" && (
                <div
                  className="absolute top-full left-0 w-64 mt-1 bg-white rounded-lg shadow-lg border border-gray-100 py-2"
                  onMouseEnter={() => setOpenDropdown("product")}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  {navigation.product.items.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="block px-4 py-2 text-sm text-gray-700 hover:text-primary hover:bg-gray-50 transition-colors"
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Solutions Mega Dropdown */}
            <div className="relative">
              <button
                className="flex items-center space-x-1 px-4 py-2 text-sm font-medium text-gray-700 hover:text-primary rounded-lg hover:bg-gray-50 transition-colors"
                onMouseEnter={() => setOpenDropdown("solutions")}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <span>{navigation.solutions.name}</span>
                <ChevronDown className="w-4 h-4" />
              </button>
              {openDropdown === "solutions" && (
                <div
                  className="absolute top-full left-0 w-[480px] mt-1 bg-white rounded-lg shadow-lg border border-gray-100 p-6"
                  onMouseEnter={() => setOpenDropdown("solutions")}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <div className="grid grid-cols-2 gap-6">
                    {navigation.solutions.sections.map((section) => (
                      <div key={section.title}>
                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                          {section.title}
                        </h3>
                        <ul className="space-y-2">
                          {section.items.map((item) => (
                            <li key={item.href}>
                              <Link
                                href={item.href}
                                className="text-sm text-gray-700 hover:text-primary transition-colors"
                              >
                                {item.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Pricing Link */}
            <Link
              href={navigation.pricing.href}
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-primary rounded-lg hover:bg-gray-50 transition-colors"
            >
              {navigation.pricing.name}
            </Link>

            {/* Resources Dropdown */}
            <div className="relative">
              <button
                className="flex items-center space-x-1 px-4 py-2 text-sm font-medium text-gray-700 hover:text-primary rounded-lg hover:bg-gray-50 transition-colors"
                onMouseEnter={() => setOpenDropdown("resources")}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <span>{navigation.resources.name}</span>
                <ChevronDown className="w-4 h-4" />
              </button>
              {openDropdown === "resources" && (
                <div
                  className="absolute top-full left-0 w-56 mt-1 bg-white rounded-lg shadow-lg border border-gray-100 py-2"
                  onMouseEnter={() => setOpenDropdown("resources")}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  {navigation.resources.items.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="block px-4 py-2 text-sm text-gray-700 hover:text-primary hover:bg-gray-50 transition-colors"
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Company Dropdown */}
            <div className="relative">
              <button
                className="flex items-center space-x-1 px-4 py-2 text-sm font-medium text-gray-700 hover:text-primary rounded-lg hover:bg-gray-50 transition-colors"
                onMouseEnter={() => setOpenDropdown("company")}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <span>{navigation.company.name}</span>
                <ChevronDown className="w-4 h-4" />
              </button>
              {openDropdown === "company" && (
                <div
                  className="absolute top-full left-0 w-48 mt-1 bg-white rounded-lg shadow-lg border border-gray-100 py-2"
                  onMouseEnter={() => setOpenDropdown("company")}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  {navigation.company.items.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="block px-4 py-2 text-sm text-gray-700 hover:text-primary hover:bg-gray-50 transition-colors"
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Desktop CTA Buttons */}
          <div className="hidden lg:flex items-center space-x-3">
            <Link href="/demo">
              <Button variant="outline" size="sm">
                See it in action
              </Button>
            </Link>
            <Link href="/auth/signin">
              <Button size="sm" className="bg-primary hover:bg-primary/90">
                Get started
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-50"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-gray-100">
          <div className="px-4 py-6 space-y-4">
            <Link href="/product" className="block text-base font-medium text-gray-900">
              Product
            </Link>
            <Link href="/solutions" className="block text-base font-medium text-gray-900">
              Solutions
            </Link>
            <Link href="/pricing" className="block text-base font-medium text-gray-900">
              Pricing
            </Link>
            <Link href="/resources" className="block text-base font-medium text-gray-900">
              Resources
            </Link>
            <Link href="/about" className="block text-base font-medium text-gray-900">
              Company
            </Link>
            <div className="pt-4 space-y-2">
              <Link href="/demo" className="block">
                <Button variant="outline" className="w-full">
                  See it in action
                </Button>
              </Link>
              <Link href="/auth/signin" className="block">
                <Button className="w-full bg-primary hover:bg-primary/90">
                  Get started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
