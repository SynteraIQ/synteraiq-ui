#!/bin/bash

echo "🌐 Starting Synteraiq UI - Website Application..."
echo "================================================"

# Change to project root directory
cd "$(dirname "$0")/.."

# Kill any existing processes on port 3001
echo "Killing existing processes on port 3001..."
lsof -ti:3001 | xargs kill -9 2>/dev/null || true

# Wait a moment
sleep 2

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
    echo "📦 Installing frontend dependencies..."
    npm install
    echo "✅ Frontend dependencies installed"
else
    echo "✅ Frontend dependencies already installed"
fi

echo ""
echo "Starting Website Application..."
echo "Website URL: http://localhost:3001"
echo "Press Ctrl+C to stop the server"
echo ""

# Start website application
cd apps/website && npm run dev 