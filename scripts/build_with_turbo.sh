#!/bin/bash

echo "🚀 Building Synteraiq UI Monorepo with Turbo..."
echo "=============================================="

# Change to project root directory
cd "$(dirname "$0")/.."

# Environment Setup Section
echo "🔧 Setting up environment..."

# Create .env.local file only if it doesn't exist
if [ ! -f ".env.local" ]; then
    if [ -f ".env.example" ]; then
        cp .env.example .env.local
        echo "✅ Environment file created from .env.example: .env.local"
    else
        echo "❌ .env.example not found. Please create it first."
        exit 1
    fi
else
    echo "✅ Environment file already exists: .env.local"
fi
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

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Check if turbo is installed
if ! command -v turbo &> /dev/null; then
    echo "📦 Installing Turbo..."
    npm install -g turbo
fi

# Clean previous builds
echo "🧹 Cleaning previous builds..."
turbo run clean

# Build all applications and packages
echo "🏗️  Building all applications and packages with Turbo..."
turbo run build
BUILD_STATUS=$?

if [ $BUILD_STATUS -eq 0 ]; then
    echo "✅ All builds completed successfully!"
    echo ""
    echo "📊 Build Summary:"
    echo "- Admin app: apps/admin/.next"
    echo "- Website app: apps/website/.next"
    echo "- Runtime app: apps/runtime/.next"
    echo "- Packages: All packages built and type-checked"
else
    echo "❌ Build failed."
    exit $BUILD_STATUS
fi 