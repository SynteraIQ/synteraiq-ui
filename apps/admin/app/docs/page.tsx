import Link from 'next/link';
import { Card, CardContent, CardHeader } from '@synteraiq/design-system';
import { docsNavPillars } from '@/src/features/docs/config/docsNav';
import { BookOpen, Rocket, CheckSquare, HelpCircle, Building2, FlaskConical } from 'lucide-react';

export default function DocsLandingPage() {
  const quickstarts = [
    { title: 'Get started', href: '/docs/getting-started', description: 'Log in, choose account and workspace, and use the main navigation', icon: Rocket },
    { title: 'Create a proposal', href: '/docs/tasks/capex-proposals', description: 'Create and submit a CapEx proposal', icon: BookOpen },
    { title: 'Handle approvals', href: '/docs/tasks/approvals', description: 'View pending approvals and approve or reject', icon: CheckSquare },
  ];

  const pillarIcons: Record<string, typeof Building2> = {
    'Enterprise AI': Building2,
    'AI Evals - Agent First': FlaskConical,
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight">SynteraIQ Documentation</h1>
        <p className="mt-2 text-muted-foreground">
          SynteraIQ Platform: <strong>Enterprise AI</strong> and <strong>AI Evals - Agent First</strong>. Business workflows, playbooks, governance, and agent-centric evaluation and certification.
        </p>
      </div>

      <section className="mb-10">
        <h2 className="text-lg font-semibold mb-4">Product pillars</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {docsNavPillars.sort((a, b) => a.order - b.order).map((pillar) => {
            const Icon = pillarIcons[pillar.title] ?? HelpCircle;
            const firstHref = pillar.sections[0]?.items[0]?.href ?? '/docs';
            return (
              <Link key={pillar.title} href={firstHref}>
                <Card className="h-full transition-colors hover:bg-muted/50">
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Icon className="h-5 w-5 text-primary" />
                      <span className="font-medium">{pillar.title}</span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {pillar.sections.flatMap((s) => s.items).length} articles
                    </p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mb-10">
        <h2 className="text-lg font-semibold mb-4">Quickstarts</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quickstarts.map((q) => (
            <Link key={q.href} href={q.href}>
              <Card className="h-full transition-colors hover:bg-muted/50">
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2">
                    <q.icon className="h-5 w-5 text-primary" />
                    <span className="font-medium">{q.title}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{q.description}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <HelpCircle className="h-5 w-5" />
          All sections
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {docsNavPillars.sort((a, b) => a.order - b.order).map((pillar) =>
            pillar.sections.sort((a, b) => a.order - b.order).map((section) => {
              const href = section.items[0]?.href ?? '/docs';
              return (
                <Link key={`${pillar.title}-${section.title}`} href={href}>
                  <Card className="h-full transition-colors hover:bg-muted/50">
                    <CardHeader>
                      <span className="font-medium">{pillar.title} › {section.title}</span>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">
                        {section.items.length} articles
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
