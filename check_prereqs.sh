#!/bin/bash

# Check for Node.js
if ! command -v node &> /dev/null
then
    echo "Node.js not found. Installing Node.js (using Homebrew)..."
    if command -v brew &> /dev/null; then
        brew install node
    else
        echo "Homebrew not found. Please install Node.js manually from https://nodejs.org/"
        exit 1
    fi
else
    echo "Node.js is installed: $(node -v)"
fi

# Check for npm
if ! command -v npm &> /dev/null
then
    echo "npm not found. Please install Node.js (which includes npm) from https://nodejs.org/"
    exit 1
else
    echo "npm is installed: $(npm -v)"
fi 