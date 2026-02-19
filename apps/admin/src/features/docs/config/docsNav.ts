/**
 * Documentation navigation: two pillars (Enterprise AI, AI Evals - Agent First).
 * Used by the docs layout sidebar, landing page, and llms.txt.
 */

export interface DocsNavItem {
  title: string;
  href: string;
  description?: string;
}

export interface DocsNavSection {
  title: string;
  order: number;
  items: DocsNavItem[];
}

export interface DocsNavPillar {
  title: string;
  order: number;
  sections: DocsNavSection[];
}

export const docsNavPillars: DocsNavPillar[] = [
  {
    title: 'Enterprise AI',
    order: 1,
    sections: [
      {
        title: 'Assistant',
        order: 1,
        items: [
          { title: 'Sign up', href: '/docs/capex-playbook/sign-up', description: 'Get access and log in' },
          { title: 'Users, roles, and departments', href: '/docs/capex-playbook/users-roles-departments', description: 'Users, roles, departments' },
          { title: 'Assistant specific', href: '/docs/capex-playbook/playbook-specific', description: 'Proposals, approvals, budget' },
        ],
      },
      {
        title: 'Getting started',
        order: 2,
        items: [
          { title: 'Overview', href: '/docs/getting-started', description: 'Log in, account, and main navigation' },
          { title: 'Logging in', href: '/docs/getting-started/login' },
          { title: 'Navigation', href: '/docs/getting-started/navigation' },
        ],
      },
      {
        title: 'Core concepts',
        order: 3,
        items: [
          { title: 'Overview', href: '/docs/concepts', description: 'Assistants, proposals, budget, roles' },
          { title: 'Assistants', href: '/docs/concepts/playbooks-workspaces' },
          { title: 'User management', href: '/docs/concepts/user-management', description: 'How users get access and where to manage them' },
          { title: 'Proposals and approvals', href: '/docs/concepts/proposals-approvals' },
          { title: 'Budget and cross-utilization', href: '/docs/concepts/budget-cross-util' },
          { title: 'Roles and permissions', href: '/docs/concepts/roles-permissions' },
        ],
      },
      {
        title: 'Tasks by area',
        order: 4,
        items: [
          { title: 'Overview', href: '/docs/tasks' },
          { title: 'Proposals', href: '/docs/tasks/capex-proposals' },
          { title: 'Approvals', href: '/docs/tasks/approvals' },
          { title: 'Cross-utilization', href: '/docs/tasks/cross-utilization' },
          { title: 'Organization', href: '/docs/tasks/organization' },
          { title: 'Governance', href: '/docs/tasks/governance' },
          { title: 'Integrations', href: '/docs/tasks/integrations' },
        ],
      },
      {
        title: 'Troubleshooting',
        order: 5,
        items: [
          { title: 'Overview', href: '/docs/troubleshooting' },
          { title: 'Common issues', href: '/docs/troubleshooting/common-issues' },
          { title: 'FAQ', href: '/docs/troubleshooting/faq' },
        ],
      },
      {
        title: 'Reference',
        order: 6,
        items: [
          { title: 'Overview', href: '/docs/reference' },
          { title: 'Glossary', href: '/docs/reference/glossary' },
          { title: 'Role–task matrix', href: '/docs/reference/role-task-matrix' },
        ],
      },
    ],
  },
  {
    title: 'AI Evals - Agent First',
    order: 2,
    sections: [
      {
        title: 'Evals',
        order: 1,
        items: [
          { title: 'Overview', href: '/docs/ai-evals', description: 'Evals and certification model' },
          { title: 'Lifecycle evals', href: '/docs/ai-evals/lifecycle', description: 'Unit, PR, pre-prod, post-deploy' },
          { title: 'Quality gates', href: '/docs/ai-evals/quality-gates', description: 'Agent, prompt, and LLM quality gates' },
          { title: 'Monitoring and governance', href: '/docs/ai-evals/monitoring-governance', description: 'Monitoring and governance extensions' },
        ],
      },
    ],
  },
];

/** Flattened sections for backward compatibility and llms.txt (pillar > section > items) */
export const docsNavSections: DocsNavSection[] = docsNavPillars
  .sort((a, b) => a.order - b.order)
  .flatMap((pillar) =>
    pillar.sections.map((s) => ({
      ...s,
      title: `${pillar.title} › ${s.title}`,
    }))
  );

/** All doc paths for llms.txt and static generation */
export const docsPaths: { path: string; title: string; description?: string }[] = docsNavPillars
  .sort((a, b) => a.order - b.order)
  .flatMap((pillar) =>
    pillar.sections.flatMap((s) =>
      s.items.map((i) => ({
        path: i.href.replace(/^\/docs\/?/, '') || 'index',
        title: i.title,
        description: i.description,
      }))
    )
  );
