#!/bin/bash

# Beezops UI - Quick Setup Script
# One-liner setup for new engineers

echo "🚀 Beezops UI - Quick Setup"
echo "=============================="

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Please run this script from the synteraiq-ui directory"
    exit 1
fi

# Run the full setup script
./setup-ui.sh 