#!/bin/bash

# Beezops Platform - Frontend Development Environment
# This script starts the Beezops frontend applications (website, admin, runtime)

set -e  # Exit on any error

echo "🚀 Starting Beezops Frontend Development Environment..."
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

# Check prerequisites
print_header "Checking Prerequisites..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js first."
    exit 1
fi
print_status "Node.js found: $(node --version)"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed. Please install npm first."
    exit 1
fi
print_status "npm found: $(npm --version)"

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    print_error "package.json not found. Please run this script from the synteraiq-ui directory."
    exit 1
fi

print_header "Setting up Frontend Dependencies..."

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    print_info "Installing frontend dependencies..."
    npm install
    print_status "Frontend dependencies installed"
else
    print_status "Frontend dependencies already installed"
fi

print_header "Starting Beezops Frontend Applications..."

echo ""
print_info "Frontend Components:"
echo "   🌐 Website: http://localhost:3001 (Marketing site)"
echo "   ⚙️  Admin: http://localhost:3000 (Admin interface)"
echo "   📊 Runtime: http://localhost:3002 (Runtime interface)"
echo ""

# Function to cleanup on exit
cleanup() {
    echo ""
    print_header "Stopping all frontend services..."
    
    if [ ! -z "$WEBSITE_PID" ]; then
        kill $WEBSITE_PID 2>/dev/null || true
        print_status "Website app stopped"
    fi
    
    if [ ! -z "$ADMIN_PID" ]; then
        kill $ADMIN_PID 2>/dev/null || true
        print_status "Admin app stopped"
    fi
    
    if [ ! -z "$RUNTIME_PID" ]; then
        kill $RUNTIME_PID 2>/dev/null || true
        print_status "Runtime app stopped"
    fi
    
    print_status "All frontend services stopped"
    exit 0
}

# Set up signal handlers
trap cleanup SIGINT SIGTERM

print_info "Starting Frontend Apps..."

# Start website app in background
print_info "Starting Website App..."
npm run dev:website &
WEBSITE_PID=$!
print_status "Website app started (PID: $WEBSITE_PID)"

# Start admin app in background
print_info "Starting Admin App..."
npm run dev:admin &
ADMIN_PID=$!
print_status "Admin app started (PID: $ADMIN_PID)"

# Start runtime app in background
print_info "Starting Runtime App..."
npm run dev:runtime &
RUNTIME_PID=$!
print_status "Runtime app started (PID: $RUNTIME_PID)"

echo ""
print_status "🎉 Beezops Frontend Applications are now running!"
echo ""
print_info "Access Points:"
echo "   🌐 Website (Marketing): http://localhost:3001"
echo "   ⚙️  Admin Interface: http://localhost:3000"
echo "   📊 Runtime Interface: http://localhost:3002"
echo ""
print_info "Development Workflow:"
echo "   • Marketing site: http://localhost:3001 (always shows website)"
echo "   • Admin interface: http://localhost:3000 (requires authentication)"
echo "   • Runtime interface: http://localhost:3002 (user-facing app)"
echo ""
print_warning "Note: Backend API is not started. Make sure to start it separately if needed."
print_warning "Press Ctrl+C to stop all frontend services"
echo ""

# Wait for all processes
wait 