#!/bin/bash

echo "🛠️  Building Synteraiq UI - Website Application..."
echo "==============================================="

# Change to project root directory
cd "$(dirname "$0")/.."

# Run dependency installation script
./scripts/install_deps.sh || { echo "❌ Dependency installation failed."; exit 1; }

echo ""
echo "📦 Dependencies installed. Proceeding to build..."
echo ""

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

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ package.json not found. Please run this script from the synteraiq-ui directory."
    exit 1
fi

# Build the website application
cd apps/website

echo "🏗️  Running website build..."
npm run build
BUILD_STATUS=$?

if [ $BUILD_STATUS -eq 0 ]; then
    echo "✅ Website build completed successfully!"
else
    echo "❌ Website build failed."
    exit $BUILD_STATUS
fi 