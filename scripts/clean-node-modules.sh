#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}Starting node_modules cleanup...${NC}"
echo ""

# Counter for removed directories
REMOVED_COUNT=0

# Remove root node_modules
if [ -d "node_modules" ]; then
    echo -e "${RED}Removing:${NC} ./node_modules"
    rm -rf node_modules
    ((REMOVED_COUNT++))
fi

# Remove node_modules from all apps
echo -e "${YELLOW}Cleaning apps...${NC}"
for app_dir in apps/*/; do
    if [ -d "${app_dir}node_modules" ]; then
        echo -e "${RED}Removing:${NC} ${app_dir}node_modules"
        rm -rf "${app_dir}node_modules"
        ((REMOVED_COUNT++))
    fi
done

# Remove node_modules from all packages
echo -e "${YELLOW}Cleaning packages...${NC}"
for pkg_dir in packages/*/; do
    if [ -d "${pkg_dir}node_modules" ]; then
        echo -e "${RED}Removing:${NC} ${pkg_dir}node_modules"
        rm -rf "${pkg_dir}node_modules"
        ((REMOVED_COUNT++))
    fi
done

# Next.js build caches (safe to delete; fixes stale/turbo output after tree copies)
echo -e "${YELLOW}Cleaning Next.js .next folders...${NC}"
for app_dir in apps/*/; do
    if [ -d "${app_dir}.next" ]; then
        echo -e "${RED}Removing:${NC} ${app_dir}.next"
        rm -rf "${app_dir}.next"
    fi
done
if [ -d ".next" ]; then
    echo -e "${RED}Removing:${NC} ./.next"
    rm -rf .next
fi

echo ""
echo -e "${GREEN}✓ Cleanup complete!${NC}"
echo -e "${GREEN}Removed ${REMOVED_COUNT} node_modules directories${NC}"
echo ""
echo "To reinstall dependencies:"
echo "  - For the whole monorepo: npm run setup"
echo "  - For mobile app only: cd apps/mobile && npm install"
echo ""