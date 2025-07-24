#!/bin/bash

echo "📦 Installing Synteraiq UI Dependencies..."
echo "=========================================="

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

echo "Node.js version: $(node --version)"
echo "npm version: $(npm --version)"
echo ""

# Clean existing node_modules if requested
if [ "$1" = "--clean" ]; then
    echo "🧹 Cleaning existing node_modules..."
    rm -rf node_modules
    rm -rf apps/*/node_modules
    rm -rf packages/*/node_modules
    echo "✅ Cleaned existing node_modules"
    echo ""
fi

# Install root dependencies
echo "📦 Installing root dependencies..."
npm install
echo "✅ Root dependencies installed"
echo ""

# Install app dependencies
echo "📦 Installing app dependencies..."
cd apps/admin && npm install && cd ../..
echo "✅ Admin app dependencies installed"

cd apps/website && npm install && cd ../..
echo "✅ Website app dependencies installed"

cd apps/runtime && npm install && cd ../..
echo "✅ Runtime app dependencies installed"
echo ""

# Install package dependencies
echo "📦 Installing package dependencies..."
cd packages/config && npm install && cd ../..
echo "✅ Config package dependencies installed"

cd packages/hooks && npm install && cd ../..
echo "✅ Hooks package dependencies installed"

cd packages/ui-kit && npm install && cd ../..
echo "✅ UI Kit package dependencies installed"

cd packages/ui-components && npm install && cd ../..
echo "✅ UI Components package dependencies installed"

cd packages/utils && npm install && cd ../..
echo "✅ Utils package dependencies installed"
echo ""


echo "🎉 All dependencies installed successfully!"
echo ""
echo "You can now run:"
echo "  ./scripts/start_all.sh      # Start all applications"
echo "  ./scripts/start_admin.sh    # Start admin only"
echo "  ./scripts/start_website.sh  # Start website only"
echo "  ./scripts/start_runtime.sh  # Start runtime only" 