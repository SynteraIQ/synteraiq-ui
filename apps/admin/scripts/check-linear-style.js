#!/usr/bin/env node

/**
 * Linear Style Checker
 * 
 * This script checks for common Linear-style violations in TSX files.
 * Run before committing to ensure design consistency.
 * 
 * Usage:
 *   node scripts/check-linear-style.js
 *   node scripts/check-linear-style.js --fix  (auto-fix some issues)
 */

const fs = require('fs');
const path = require('path');
const glob = require('glob');

// Colors for terminal output
const colors = {
    reset: '\x1b[0m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
};

const log = {
    error: (msg) => console.log(`${colors.red}❌ ${msg}${colors.reset}`),
    warn: (msg) => console.log(`${colors.yellow}⚠️  ${msg}${colors.reset}`),
    success: (msg) => console.log(`${colors.green}✅ ${msg}${colors.reset}`),
    info: (msg) => console.log(`${colors.blue}ℹ️  ${msg}${colors.reset}`),
};

// ============================================================
// VIOLATION RULES
// ============================================================

const dialogRules = [
    {
        name: 'Invalid dialog size',
        pattern: /DialogContent.*className="[^"]*(?:sm:max-w-(?:xl|2xl|3xl|4xl|5xl|lg|md|sm)|max-w-screen-)/g,
        message: 'Use approved dialog sizes: sm:max-w-[400px], [500px], [600px], or [800px]',
        severity: 'error',
        file: 'DIALOG_DESIGN_RULES.md',
    },
    {
        name: 'Missing dialog header border',
        pattern: /DialogHeader(?!.*border-b)/g,
        message: 'DialogHeader must have "pb-4 border-b"',
        severity: 'error',
        file: 'DIALOG_DESIGN_RULES.md',
    },
    {
        name: 'Missing dialog footer border',
        pattern: /DialogFooter(?!.*border-t)/g,
        message: 'DialogFooter must have "pt-4 border-t"',
        severity: 'error',
        file: 'DIALOG_DESIGN_RULES.md',
    },
    {
        name: 'Wrong dialog title size',
        pattern: /DialogTitle.*className="[^"]*(?:text-lg|text-xl|text-2xl)/g,
        message: 'DialogTitle must use "text-base font-semibold"',
        severity: 'error',
        file: 'DIALOG_DESIGN_RULES.md',
    },
    {
        name: 'Wrong button height',
        pattern: /<Button[^>]*className="[^"]*h-10/g,
        message: 'Buttons must use "h-9 text-sm"',
        severity: 'error',
        file: 'DIALOG_DESIGN_RULES.md',
    },
    {
        name: 'Wrong input height',
        pattern: /<Input[^>]*className="[^"]*h-10/g,
        message: 'Inputs must use "h-9 text-sm"',
        severity: 'error',
        file: 'DIALOG_DESIGN_RULES.md',
    },
    {
        name: 'Direct API call in component',
        pattern: /(?:const|let|var)\s+\w+\s*=\s*async\s*\([^)]*\)\s*=>\s*\{[^}]*fetch\(/g,
        message: 'Use React Query hooks from src/features/*/api/ instead of direct fetch calls',
        severity: 'warn',
        file: 'DIALOG_DESIGN_RULES.md',
    },
];

const tableRules = [
    {
        name: 'Custom table instead of LinearTable',
        pattern: /<table[^>]*>/g,
        message: 'Use LinearTable component instead of custom <table>',
        severity: 'error',
        file: 'DESIGN_RULES.md',
    },
    {
        name: 'PageHeader in list page',
        pattern: /<PageHeader/g,
        message: 'Do not use PageHeader - breadcrumb provides context',
        severity: 'error',
        file: 'DESIGN_RULES.md',
    },
    {
        name: 'Manual padding in IQPanelView',
        pattern: /IQPanelView[^>]*>[\s\S]*?<div[^>]*className="[^"]*(?:px-6|py-4)/g,
        message: 'IQPanelView handles padding - do not add manual padding',
        severity: 'warn',
        file: 'DESIGN_RULES.md',
    },
];

// ============================================================
// FILE SCANNER
// ============================================================

function scanFile(filePath, rules) {
    const content = fs.readFileSync(filePath, 'utf-8');
    const violations = [];

    for (const rule of rules) {
        const matches = content.matchAll(rule.pattern);
        
        for (const match of matches) {
            const lineNumber = content.substring(0, match.index).split('\n').length;
            violations.push({
                file: filePath,
                line: lineNumber,
                rule: rule.name,
                message: rule.message,
                severity: rule.severity,
                docFile: rule.file,
                match: match[0].substring(0, 50),
            });
        }
    }

    return violations;
}

function scanDirectory(pattern, rules) {
    const files = glob.sync(pattern, {
        ignore: ['**/node_modules/**', '**/dist/**', '**/build/**', '**/.next/**'],
    });

    const allViolations = [];

    for (const file of files) {
        const violations = scanFile(file, rules);
        allViolations.push(...violations);
    }

    return allViolations;
}

// ============================================================
// REPORTING
// ============================================================

function reportViolations(violations) {
    if (violations.length === 0) {
        log.success('No Linear-style violations found!');
        return 0;
    }

    const errors = violations.filter(v => v.severity === 'error');
    const warnings = violations.filter(v => v.severity === 'warn');

    console.log('\n' + '='.repeat(80));
    console.log(`${colors.magenta}Linear Style Violations Report${colors.reset}`);
    console.log('='.repeat(80) + '\n');

    // Group by file
    const byFile = violations.reduce((acc, v) => {
        if (!acc[v.file]) acc[v.file] = [];
        acc[v.file].push(v);
        return acc;
    }, {});

    for (const [file, fileViolations] of Object.entries(byFile)) {
        console.log(`${colors.blue}${file}${colors.reset}`);
        
        for (const v of fileViolations) {
            const icon = v.severity === 'error' ? '❌' : '⚠️';
            const color = v.severity === 'error' ? colors.red : colors.yellow;
            
            console.log(`  ${color}${icon} Line ${v.line}:${colors.reset} ${v.message}`);
            console.log(`     Rule: ${v.rule}`);
            console.log(`     See: apps/admin/${v.docFile}`);
            console.log(`     Code: ${v.match}...`);
            console.log();
        }
    }

    console.log('='.repeat(80));
    console.log(`${colors.red}Errors: ${errors.length}${colors.reset}  |  ${colors.yellow}Warnings: ${warnings.length}${colors.reset}`);
    console.log('='.repeat(80) + '\n');

    if (errors.length > 0) {
        log.error('Fix errors before committing!');
        return 1;
    } else if (warnings.length > 0) {
        log.warn('Consider fixing warnings for better code quality');
        return 0; // Don't block on warnings
    }

    return 0;
}

// ============================================================
// MAIN
// ============================================================

function main() {
    log.info('Scanning for Linear-style violations...\n');

    const allRules = [...dialogRules, ...tableRules];

    // Scan all TSX files in the app
    const violations = scanDirectory('app/**/*.tsx', allRules);

    // Also scan view components
    violations.push(...scanDirectory('app/**/views/**/*.tsx', allRules));

    return reportViolations(violations);
}

// Run the checker
const exitCode = main();
process.exit(exitCode);

