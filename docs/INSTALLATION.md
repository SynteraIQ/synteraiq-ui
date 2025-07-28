# Synteraiq UI Installation Guide

This guide provides the essential steps to set up and run the Synteraiq UI apps.

## Prerequisites
- Node.js (v18 or higher) and npm (v9 or higher) must be installed.
- For macOS/Linux, you can check and auto-install (with Homebrew) by running:
  ```bash
  ./check_prereqs.sh
  ```
- For Windows, please install Node.js from https://nodejs.org/ and restart your terminal.

## Clean Install
To perform a clean install of all dependencies:
```bash
npm run clean-install
```

## Upgrade Dependencies
To upgrade all dependencies:
```bash
npm run upgrade
```

## Running the UI Apps
To run the admin app:
```bash
npm run dev-admin
```
To run the website app:
```bash
npm run dev-website
```
To run the runtime app:
```bash
npm run dev-runtime
```

Open each app in a separate terminal if you want to run them simultaneously. 