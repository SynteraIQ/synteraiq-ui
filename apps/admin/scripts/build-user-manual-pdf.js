#!/usr/bin/env node
/**
 * Convert public/documentation/user-manual.md to PDF.
 * Run from apps/admin: node scripts/build-user-manual-pdf.js
 * Output: public/documentation/User-Manual.pdf
 */
const path = require('path');
const mdToPdf = require('md-to-pdf').default || require('md-to-pdf');

const root = path.join(__dirname, '..');
const input = path.join(root, 'public/documentation/user-manual.md');
const dest = path.join(root, 'public/documentation/User-Manual.pdf');

mdToPdf(
  { path: input },
  {
    dest,
    pdf_options: {
      format: 'A4',
      margin: { top: '20mm', right: '20mm', bottom: '20mm', left: '20mm' },
    },
  }
)
  .then(() => console.log('PDF written:', dest))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
