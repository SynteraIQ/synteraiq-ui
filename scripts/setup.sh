#!/bin/bash

echo "🚀 Setting up Synteraiq UI Monorepo"
echo "=============================================="

# Define blacklisted directories that should be skipped during installation
BLACKLIST_DIRS=(
    "apps/mobile"
    "packages/config"
)

# Function to check if a directory is blacklisted
is_blacklisted() {
    local dir="$1"
    for blacklisted in "${BLACKLIST_DIRS[@]}"; do
        if [[ "$dir" == *"$blacklisted"* ]]; then
            return 0  # Directory is blacklisted
        fi
    done
    return 1  # Directory is not blacklisted
}

# Change to immediate parent directory of the script
cd "$(dirname "$0")/.."


# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if Node.js version is >= 22.0.0
if [ "$(node --version | cut -d 'v' -f 2 | cut -d '.' -f 1)" -lt 22 ]; then
    echo "❌ Node.js version is less than 22.0.0. Please update Node.js."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

# Check if npm version is >= 10.0.0
if [ "$(npm --version | cut -d 'v' -f 2 | cut -d '.' -f 1)" -lt 10 ]; then
    echo "❌ npm version is less than 10.0.0. Please update npm."
    exit 1
fi

# Install dependencies if node_modules doesn't exist
echo "📦 Installing dependencies from lock file"
npm ci

# Install dependencies in playwright app
    echo "📦 Installing dependencies in playwright app"
    cd apps/playwright
    npm install
    echo "⚙️ Installing Playwright chromium"
    npx playwright install

    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
         
        echo "⚙️ Installing system dependencies for Playwright"
            sudo npx playwright install-deps
        fi
        
    cd ..


# Install dependencies in mobile app
# prompt
read -p "Do you want to install dependencies in mobile app? (y/n) " -n 1 -r
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "📦 Installing dependencies in mobile app"
    cd apps/mobile
    npm install
   
    cd ..
fi

# Clean previous builds
echo "🧹 Cleaning previous builds..."
echo "✅ Setup complete"
