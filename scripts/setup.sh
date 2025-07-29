#!/bin/bash

echo "🚀 Building Synteraiq UI Monorepo with Turbo..."
echo "=============================================="

# Change to immediate parent directory of the script
cd "$(dirname "$0")/.."


# Environment Setup Section
echo "🔧 Setting up environment..."

# Create .env file only if it doesn't exist
ls -la
if [ ! -f ".env" ]; then
    if [ -f ".env.example" ]; then
        cp .env.example .env
        echo "✅ Environment file created from .env.example: .env"
    else
        echo "❌ .env.example not found. Please create it first."
        exit 1
    fi
else
    echo "✅ Environment file already exists: .env"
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

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies from lock file"
    npm ci
fi

# Check if turbo is installed
if ! command -v turbo &> /dev/null; then
    echo "📦 Installing Turbo..."
    npm i -g turbo@2.0.0
fi

# Clean previous builds
echo "🧹 Cleaning previous builds..."
turbo run clean
