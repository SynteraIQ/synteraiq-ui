#!/bin/bash

echo "🚀 Building Synteraiq UI Monorepo with Turbo..."
echo "=============================================="

# Change to immediate parent directory of the script
cd "$(dirname "$0")/.."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies from lock file"
    npm ci
fi

# Install dependencies in all packages
echo "📦 Installing dependencies in packages..."
for dir in packages/*/; do
    if [ -f "${dir}package.json" ]; then
        echo "Installing dependencies in ${dir}"
        (cd "$dir" && npm install)
    fi
done

# Install dependencies in all apps
echo "📦 Installing dependencies in apps..."
for dir in apps/*/; do
    if [ -f "${dir}package.json" ]; then
        echo "Installing dependencies in ${dir}"
        (cd "$dir" && npm install)
    fi
done

# Clean previous builds
echo "🧹 Cleaning previous builds..."
echo "✅ Setup complete"
