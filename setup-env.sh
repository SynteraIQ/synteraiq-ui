#!/bin/bash

# Synteraiq UI Environment Setup Script

echo "Setting up environment for Synteraiq UI..."

# Check if .env.local already exists
if [ -f ".env.local" ]; then
    echo "Warning: .env.local already exists. This will overwrite it."
    read -p "Do you want to continue? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Setup cancelled."
        exit 1
    fi
fi

# Get API URL from user
echo "Please enter the API URL for your backend:"
echo "  - Development: http://localhost:5001"
echo "  - Production: https://api.yourdomain.com"
read -p "API URL (default: http://localhost:5001): " api_url

# Use default if empty
if [ -z "$api_url" ]; then
    api_url="http://localhost:5001"
fi

# Create .env.local file
cat > .env.local << EOF
# API Configuration
NEXT_PUBLIC_API_URL=$api_url

# Development Settings
NODE_ENV=development

# Add any other environment variables below
EOF

echo "Environment file created: .env.local"
echo "API URL set to: $api_url"
echo ""
echo "Next steps:"
echo "1. Install dependencies: npm install"
echo "2. Start development server: npm run dev"
echo "3. Open http://localhost:3000 in your browser" 