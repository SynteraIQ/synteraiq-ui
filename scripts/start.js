#!/usr/bin/env node
/**
 * Platform-safe start script: runs `npm start` in the target app directory
 * without relying on bash/powershell, so it works in Linux containers and on Windows.
 */
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

const appName = process.argv[2];
if (!appName) {
  console.error('❌ Please provide an app name');
  console.error('Usage: node scripts/start.js <app-name>');
  console.error('Available apps:');
  const appsDir = path.join(__dirname, '..', 'apps');
  if (fs.existsSync(appsDir)) {
    fs.readdirSync(appsDir).filter((f) => fs.statSync(path.join(appsDir, f)).isDirectory()).forEach((f) => console.error(`  ${f}`));
  }
  process.exit(1);
}

const appPath = path.join(__dirname, '..', 'apps', appName);
if (!fs.existsSync(appPath) || !fs.statSync(appPath).isDirectory()) {
  console.error(`❌ App '${appName}' not found in apps/ directory`);
  process.exit(1);
}
const packageJsonPath = path.join(appPath, 'package.json');
if (!fs.existsSync(packageJsonPath)) {
  console.error(`❌ No package.json found in apps/${appName}`);
  process.exit(1);
}

const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';

console.log(`▶️ Starting ${appName}...`);
const child = spawn(npmCmd, ['start'], {
  cwd: appPath,
  stdio: 'inherit',
  shell: false,
});

child.on('error', (err) => {
  console.error('Failed to start:', err.message);
  process.exit(1);
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.exit(128 + (signal === 'SIGKILL' ? 9 : 0));
  }
  process.exit(code ?? 0);
});
