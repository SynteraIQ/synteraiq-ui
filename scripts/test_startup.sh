#!/bin/bash

echo "Testing Synteraiq UI Startup Configuration..."
echo "============================================"

# Change to project root directory
cd "$(dirname "$0")/.."

# Test 1: Check if Node.js is installed
if command -v node &> /dev/null; then
    echo "✅ Node.js found: $(node --version)"
else
    echo "❌ Node.js is not installed"
    exit 1
fi

# Test 2: Check if npm is installed
if command -v npm &> /dev/null; then
    echo "✅ npm found: $(npm --version)"
else
    echo "❌ npm is not installed"
    exit 1
fi

# Test 3: Check if we're in the right directory
if [ -f "package.json" ]; then
    echo "✅ package.json found"
else
    echo "❌ package.json not found"
    exit 1
fi

# Test 4: Check if turbo is available
if [ -f "node_modules/.bin/turbo" ] || npm list turbo > /dev/null 2>&1; then
    echo "✅ Turbo is available"
else
    echo "❌ Turbo is not installed"
    echo "   Run: npm install"
    exit 1
fi

# Test 5: Check if all app directories exist
if [ -d "apps/admin" ]; then
    echo "✅ Admin app directory found"
else
    echo "❌ Admin app directory not found"
    exit 1
fi

if [ -d "apps/website" ]; then
    echo "✅ Website app directory found"
else
    echo "❌ Website app directory not found"
    exit 1
fi

if [ -d "apps/runtime" ]; then
    echo "✅ Runtime app directory found"
else
    echo "❌ Runtime app directory not found"
    exit 1
fi

# Test 6: Check if ports are available
if ! lsof -ti:3000 > /dev/null 2>&1; then
    echo "✅ Port 3000 (Admin) is available"
else
    echo "⚠️  Port 3000 (Admin) is in use"
fi

if ! lsof -ti:3001 > /dev/null 2>&1; then
    echo "✅ Port 3001 (Website) is available"
else
    echo "⚠️  Port 3001 (Website) is in use"
fi

if ! lsof -ti:3002 > /dev/null 2>&1; then
    echo "✅ Port 3002 (Runtime) is available"
else
    echo "⚠️  Port 3002 (Runtime) is in use"
fi

echo ""
echo "🎉 Frontend startup configuration test completed!"
echo "You can now run:"
echo "  ./scripts/start_all.sh      # Start all applications"
echo "  ./scripts/start_admin.sh    # Start admin only"
echo "  ./scripts/start_website.sh  # Start website only"
echo "  ./scripts/start_runtime.sh  # Start runtime only" 