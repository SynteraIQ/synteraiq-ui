#!/bin/bash

echo "🚀 Starting Synteraiq UI - All Applications..."
echo "=============================================="

# Change to project root directory
cd "$(dirname "$0")/.."

# Kill any existing processes on the frontend ports
echo "Killing existing processes on frontend ports..."
lsof -ti:3000 | xargs kill -9 2>/dev/null || true
lsof -ti:3001 | xargs kill -9 2>/dev/null || true
lsof -ti:3002 | xargs kill -9 2>/dev/null || true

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
echo "Starting all frontend applications..."
echo ""

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping all frontend services..."
    
    if [ ! -z "$ADMIN_PID" ]; then
        kill $ADMIN_PID 2>/dev/null || true
        echo "✅ Admin app stopped"
    fi
    
    if [ ! -z "$WEBSITE_PID" ]; then
        kill $WEBSITE_PID 2>/dev/null || true
        echo "✅ Website app stopped"
    fi
    
    if [ ! -z "$RUNTIME_PID" ]; then
        kill $RUNTIME_PID 2>/dev/null || true
        echo "✅ Runtime app stopped"
    fi
    
    echo "✅ All frontend services stopped"
    exit 0
}

# Set up signal handlers
trap cleanup SIGINT SIGTERM

# Start all applications using turbo
echo "Starting all applications with Turbo..."
npm run dev 