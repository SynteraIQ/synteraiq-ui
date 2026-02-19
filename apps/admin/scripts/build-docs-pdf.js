#!/usr/bin/env node
/**
 * Build a single PDF from in-app docs in nav order (Enterprise AI pillar).
 * Run from apps/admin: node scripts/build-docs-pdf.js
 * Output: public/docs/SynteraIQ-Documentation.pdf (or path given as first arg).
 */

const fs = require('fs');
const path = require('path');

const DOCS_DIR = path.join(__dirname, '..', 'public', 'docs');
const DEFAULT_OUTPUT = path.join(DOCS_DIR, 'SynteraIQ-Documentation.pdf');

// Doc paths in nav order (Enterprise AI pillar from docsNav.ts). Paths without .md use /index.md.
const DOC_PATHS_IN_ORDER = [
  // CapEx Assistant
  'capex-playbook/index',
  'capex-playbook/sign-up',
  'capex-playbook/users-roles-departments',
  'capex-playbook/playbook-specific',
  // Getting started
  'getting-started/index',
  'getting-started/login',
  'getting-started/navigation',
  // Core concepts
  'concepts/index',
  'concepts/playbooks-workspaces',
  'concepts/user-management',
  'concepts/proposals-approvals',
  'concepts/budget-cross-util',
  'concepts/roles-permissions',
  // Tasks
  'tasks/index',
  'tasks/capex-proposals',
  'tasks/approvals',
  'tasks/cross-utilization',
  'tasks/organization',
  'tasks/governance',
  'tasks/integrations',
  // Troubleshooting
  'troubleshooting/index',
  'troubleshooting/common-issues',
  'troubleshooting/faq',
  // Reference
  'reference/index',
  'reference/glossary',
  'reference/role-task-matrix',
];

function resolveFilePath(segment) {
  const withExt = path.join(DOCS_DIR, segment + '.md');
  if (fs.existsSync(withExt)) return withExt;
  const indexPath = path.join(DOCS_DIR, segment, 'index.md');
  if (fs.existsSync(indexPath)) return indexPath;
  return null;
}

function stripFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (match) {
    const fm = match[1];
    const body = match[2].trim();
    let title = null;
    const titleMatch = fm.match(/^title:\s*["']?([^"'\n]+)["']?/m);
    if (titleMatch) title = titleMatch[1].trim();
    return { title, body };
  }
  return { title: null, body: raw.trim() };
}

async function main() {
  const outPath = path.resolve(process.argv[2] || DEFAULT_OUTPUT);
  const parts = [];

  for (const segment of DOC_PATHS_IN_ORDER) {
    const filePath = resolveFilePath(segment);
    if (!filePath) {
      console.warn('Skip (not found):', segment);
      continue;
    }
    const raw = fs.readFileSync(filePath, 'utf8');
    const { title, body } = stripFrontmatter(raw);
    const heading = title ? `# ${title}\n\n` : '';
    parts.push(heading + body);
  }

  const pageBreak = '\n\n<div style="page-break-after: always;"></div>\n\n';
  const combined = parts.join(pageBreak);

  const outDir = path.dirname(outPath);
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  const combinedPath = path.join(outDir, '_combined-docs.md');
  fs.writeFileSync(combinedPath, combined, 'utf8');

  try {
    const mdToPdf = require('md-to-pdf').default || require('md-to-pdf');
    await mdToPdf(
      { path: combinedPath },
      {
        dest: outPath,
        pdf_options: {
          format: 'A4',
          margin: { top: '20mm', right: '20mm', bottom: '20mm', left: '20mm' },
        },
      }
    );
    try {
      fs.unlinkSync(combinedPath);
    } catch (_) {}
    console.log('PDF written:', outPath);
  } catch (e) {
    console.error('md-to-pdf failed:', e.message);
    console.log('Combined markdown written to:', combinedPath);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
