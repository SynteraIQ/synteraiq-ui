import { docsNavPillars } from '@/src/features/docs/config/docsNav';

/**
 * Braintrust-style docs index for discovery (e.g. LLMs, search).
 * Lists all documentation pages by pillar with title and optional description.
 */
export function GET() {
  const lines: string[] = [
    '# SynteraIQ Documentation',
    '',
    'SynteraIQ Platform: Enterprise AI and AI Evals - Agent First.',
    '',
    '## Docs',
    '',
  ];

  for (const pillar of docsNavPillars.sort((a, b) => a.order - b.order)) {
    lines.push(`### ${pillar.title}`);
    lines.push('');
    for (const section of pillar.sections.sort((a, b) => a.order - b.order)) {
      for (const item of section.items) {
        const desc = item.description ? `: ${item.description}` : '';
        lines.push(`- [${item.title}](${item.href})${desc}`);
      }
    }
    lines.push('');
  }

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
