#!/bin/bash

# Check if app name is provided
if [ -z "$1" ]; then
    echo "❌ Please provide an app name"
    echo "Usage: ./runDev.sh <app-name>"
    echo "Available apps:"
    ls -1 apps/
    exit 1
fi

APP_NAME="$1"
APP_PATH="apps/$APP_NAME"

# Check if app directory exists
if [ ! -d "$APP_PATH" ]; then
    echo "❌ App '$APP_NAME' not found in apps/ directory"
    echo "Available apps:"
    ls -1 apps/
    exit 1
fi

# Check if package.json exists
if [ ! -f "$APP_PATH/package.json" ]; then
    echo "❌ No package.json found in $APP_PATH"
    exit 1
fi

echo "🚀 Running dev server for $APP_NAME..."
cd "$APP_PATH"
npm run dev