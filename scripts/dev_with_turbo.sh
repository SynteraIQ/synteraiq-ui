#!/bin/bash

echo "🚀 Starting Synteraiq UI Development Environment with Turbo..."
echo "============================================================"

# Change to project root directory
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

# Start all applications in parallel
echo "🔥 Starting all applications in parallel..."
echo ""
echo "📱 Applications will be available at:"
echo "- Admin: http://localhost:3000"
echo "- Website: http://localhost:3001"
echo "- Runtime: http://localhost:3002"
echo ""
echo "Press Ctrl+C to stop all applications"
echo ""

turbo run dev 