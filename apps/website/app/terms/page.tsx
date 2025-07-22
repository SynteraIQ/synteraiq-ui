"use client";

import Link from "next/link";
import { Button } from "../../../../packages/ui-kit/components/button";
import { ArrowLeft } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="w-full">
        <div className="h-1 w-full bg-[#a259ff]" />
        <header className="flex justify-between items-center px-8 py-3 border-b bg-white">
          <div className="flex items-center gap-2">
            <svg
              width="28"
              height="28"
              viewBox="0 0 28 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect width="28" height="28" rx="6" fill="#111" />
              <circle cx="14" cy="14" r="7" fill="#a259ff" />
            </svg>
            <span className="ml-2 text-xl font-bold tracking-tight text-black">
              Beezops
            </span>
          </div>
          <Link href="/register">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to registration
            </Button>
          </Link>
        </header>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-8">Terms of Service</h1>

        <div className="prose prose-lg max-w-none">
          <p className="text-gray-600 mb-6">Last updated: January 15, 2024</p>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              1. Acceptance of Terms
            </h2>
            <p className="text-gray-700 mb-4">
              By accessing and using Beezops, you accept and agree to be bound
              by the terms and provision of this agreement.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">2. Use License</h2>
            <p className="text-gray-700 mb-4">
              Permission is granted to temporarily download one copy of Beezops
              for personal, non-commercial transitory viewing only.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">3. Disclaimer</h2>
            <p className="text-gray-700 mb-4">
              The materials on Beezops are provided on an 'as is' basis. Beezops
              makes no warranties, expressed or implied, and hereby disclaims
              and negates all other warranties including without limitation,
              implied warranties or conditions of merchantability, fitness for a
              particular purpose, or non-infringement of intellectual property
              or other violation of rights.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">4. Limitations</h2>
            <p className="text-gray-700 mb-4">
              In no event shall Beezops or its suppliers be liable for any
              damages (including, without limitation, damages for loss of data
              or profit, or due to business interruption) arising out of the use
              or inability to use the materials on Beezops, even if Beezops or a
              Beezops authorized representative has been notified orally or in
              writing of the possibility of such damage.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              5. Revisions and Errata
            </h2>
            <p className="text-gray-700 mb-4">
              The materials appearing on Beezops could include technical,
              typographical, or photographic errors. Beezops does not warrant
              that any of the materials on its website are accurate, complete or
              current.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">6. Links</h2>
            <p className="text-gray-700 mb-4">
              Beezops has not reviewed all of the sites linked to its website
              and is not responsible for the contents of any such linked site.
              The inclusion of any link does not imply endorsement by Beezops of
              the site.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">7. Modifications</h2>
            <p className="text-gray-700 mb-4">
              Beezops may revise these terms of service for its website at any
              time without notice. By using this website you are agreeing to be
              bound by the then current version of these Terms and Conditions of
              Use.
            </p>
          </section>

          <div className="mt-12 pt-8 border-t">
            <Link href="/register">
              <Button className="bg-[#a259ff] hover:bg-[#8b4dff]">
                Back to Registration
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
