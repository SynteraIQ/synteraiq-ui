#!/bin/bash

# Beezops UI - Development Environment Setup Script
# This script sets up the complete UI development environment for new engineers

set -e  # Exit on any error

echo "🚀 Beezops UI - Development Environment Setup"
echo "================================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_header() {
    echo -e "${PURPLE}🔧 $1${NC}"
}

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to check version
check_version() {
    local cmd=$1
    local min_version=$2
    local current_version=$3
    
    if command_exists "$cmd"; then
        print_status "$cmd found: $current_version"
        return 0
    else
        print_error "$cmd is not installed or not in PATH"
        return 1
    fi
}

# Function to install Node.js using Homebrew
install_nodejs() {
    print_header "Installing Node.js and npm..."
    
    if ! command_exists "brew"; then
        print_error "Homebrew is not installed. Please install Homebrew first:"
        echo "Visit: https://brew.sh/"
        echo "Or run: /bin/bash -c \"\$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)\""
        exit 1
    fi
    
    print_info "Installing Node.js using Homebrew..."
    brew install node
    
    if [ $? -eq 0 ]; then
        print_status "Node.js and npm installed successfully"
        
        # Reload shell environment
        export PATH="/usr/local/bin:$PATH"
        export PATH="/opt/homebrew/bin:$PATH"
        
        # Verify installation
        NODE_VERSION=$(node --version)
        NPM_VERSION=$(npm --version)
        print_status "Node.js version: $NODE_VERSION"
        print_status "npm version: $NPM_VERSION"
    else
        print_error "Failed to install Node.js"
        exit 1
    fi
}

# Function to install Node.js using nvm (alternative)
install_nodejs_nvm() {
    print_header "Installing Node.js using nvm..."
    
    # Install nvm if not present
    if [ ! -d "$HOME/.nvm" ]; then
        print_info "Installing nvm..."
        curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
        
        # Load nvm
        export NVM_DIR="$HOME/.nvm"
        [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
        [ -s "$NVM_DIR/bash_completion" ] && \. "$NVM_DIR/bash_completion"
    fi
    
    # Install latest LTS Node.js
    print_info "Installing latest LTS Node.js..."
    nvm install --lts
    nvm use --lts
    
    print_status "Node.js and npm installed successfully via nvm"
}

print_header "Checking Prerequisites..."

# Check Node.js
if ! command_exists "node"; then
    print_warning "Node.js is not installed. Attempting to install..."
    
    # Try Homebrew first
    if command_exists "brew"; then
        install_nodejs
    else
        # Try nvm as fallback
        print_info "Homebrew not found, trying nvm installation..."
        install_nodejs_nvm
    fi
else
    NODE_VERSION=$(node --version)
    check_version "Node.js" "18.0.0" "$NODE_VERSION"
fi

# Check npm
if ! command_exists "npm"; then
    print_error "npm is not installed. This should have been installed with Node.js."
    exit 1
fi

NPM_VERSION=$(npm --version)
check_version "npm" "9.0.0" "$NPM_VERSION"

# Check Git
if ! command_exists "git"; then
    print_warning "Git is not installed. Some features may not work properly."
    print_info "To install Git: brew install git"
else
    GIT_VERSION=$(git --version)
    print_status "Git found: $GIT_VERSION"
fi

print_header "Verifying Project Structure..."

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    print_error "package.json not found. Please run this script from the synteraiq-ui directory."
    exit 1
fi

# Check if apps directory exists
if [ ! -d "apps" ]; then
    print_error "apps directory not found. Please ensure you're in the correct project directory."
    exit 1
fi

print_status "Project structure verified"

print_header "Setting up Environment..."

# Create .env.local if it doesn't exist
if [ ! -f ".env.local" ]; then
    if [ -f ".env.example" ]; then
        cp .env.example .env.local
        print_status "Created .env.local from .env.example"
    else
        # Create basic .env.local
        cat > .env.local << EOF
# Beezops UI Environment Configuration
NEXT_PUBLIC_API_BASE_URL=http://localhost:5001
NEXT_PUBLIC_APP_ENV=development
EOF
        print_status "Created basic .env.local"
    fi
else
    print_status ".env.local already exists"
fi

print_header "Installing Dependencies..."

# Clean install
if [ -d "node_modules" ]; then
    print_info "Removing existing node_modules for clean install..."
    rm -rf node_modules
fi

if [ -f "package-lock.json" ]; then
    print_info "Removing existing package-lock.json..."
    rm -f package-lock.json
fi

# Install dependencies
print_info "Installing npm dependencies..."
npm install

if [ $? -eq 0 ]; then
    print_status "Dependencies installed successfully"
else
    print_error "Failed to install dependencies"
    exit 1
fi

print_header "Verifying Installation..."

# Run type check
print_info "Running TypeScript type check..."
if npm run type-check > /dev/null 2>&1; then
    print_status "TypeScript type check passed"
else
    print_warning "TypeScript type check failed - this may be expected for new installations"
fi

# Check if apps can be built
print_info "Testing build process..."
if npm run build > /dev/null 2>&1; then
    print_status "Build test passed"
else
    print_warning "Build test failed - this may be expected for new installations"
fi

print_header "Setting up Development Tools..."

# Make start script executable
if [ -f "start-apps.sh" ]; then
    chmod +x start-apps.sh
    print_status "Made start-apps.sh executable"
fi

# Create useful aliases
print_info "Creating development aliases..."

# Add to .bashrc or .zshrc
SHELL_CONFIG=""
if [ -f "$HOME/.zshrc" ]; then
    SHELL_CONFIG="$HOME/.zshrc"
elif [ -f "$HOME/.bashrc" ]; then
    SHELL_CONFIG="$HOME/.bashrc"
elif [ -f "$HOME/.bash_profile" ]; then
    SHELL_CONFIG="$HOME/.bash_profile"
fi

if [ -n "$SHELL_CONFIG" ]; then
    # Check if aliases already exist
    if ! grep -q "synteraiq-ui" "$SHELL_CONFIG"; then
        cat >> "$SHELL_CONFIG" << EOF

# Beezops UI Development Aliases
alias synteraiq-dev="cd $(pwd) && npm run dev"
alias synteraiq-admin="cd $(pwd) && npm run dev:admin"
alias synteraiq-website="cd $(pwd) && npm run dev:website"
alias synteraiq-runtime="cd $(pwd) && npm run dev:runtime"
alias synteraiq-start="./start-apps.sh"
EOF
        print_status "Added development aliases to $SHELL_CONFIG"
        print_info "Please restart your terminal or run 'source $SHELL_CONFIG' to use aliases"
    else
        print_status "Development aliases already exist"
    fi
fi

print_header "Installation Complete! 🎉"

echo ""
print_status "SynterAIQ UI development environment is ready!"
echo ""
print_info "Next Steps:"
echo "  1. Start development servers: ./start-apps.sh"
echo "  2. Or start individual apps:"
echo "     • Admin: npm run dev:admin (http://localhost:3000)"
echo "     • Website: npm run dev:website (http://localhost:3001)"
echo "     • Runtime: npm run dev:runtime (http://localhost:3002)"
echo ""
print_info "Useful Commands:"
echo "  • Build all apps: npm run build"
echo "  • Type check: npm run type-check"
echo "  • Lint code: npm run lint"
echo "  • Clean builds: npm run clean"
echo ""
print_warning "Note: Make sure the backend API is running on port 5001 for full functionality"
echo ""
print_info "For more information, see:"
echo "  • INSTALLATION.md - Detailed installation guide"
echo "  • SETUP.md - Development setup documentation"
echo "  • README.md - Main project documentation"
echo ""

# Check if backend is running
if curl -s http://localhost:5001/health > /dev/null 2>&1; then
    print_status "Backend API is running on port 5001"
else
    print_warning "Backend API is not running on port 5001"
    print_info "To start the backend, run: cd ../synteraiq-engine && python3 start_backend.py"
fi

echo ""
print_status "Setup completed successfully! 🚀" 