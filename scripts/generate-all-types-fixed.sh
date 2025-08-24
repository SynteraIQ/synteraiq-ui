#!/bin/bash

# Generate TypeScript types from OpenAPI spec for all features
# Usage: ./scripts/generate-all-types-fixed.sh [api-url]

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Get API URL from argument, environment variable, or use default
API_URL="${1:-${API_URL:-http://localhost:8000}}"

echo -e "${YELLOW}🔄 Generating TypeScript types from OpenAPI spec...${NC}"
echo -e "${BLUE}API URL: $API_URL${NC}"

# Check if API is reachable
if ! curl -s -f -o /dev/null "$API_URL/openapi.json"; then
    echo -e "${RED}❌ Error: Cannot reach API at $API_URL${NC}"
    echo "Please ensure the backend is running or provide a different URL:"
    echo "  API_URL=http://your-api-url npm run generate:types"
    exit 1
fi

# Download OpenAPI spec
echo -e "${YELLOW}📥 Downloading OpenAPI spec...${NC}"
curl -s "$API_URL/openapi.json" > openapi.json

# Validate OpenAPI spec
echo -e "${YELLOW}✅ Validating OpenAPI spec...${NC}"
if ! npx --yes @apidevtools/swagger-cli validate openapi.json > /dev/null 2>&1; then
    echo -e "${RED}❌ Invalid OpenAPI spec${NC}"
    exit 1
fi

# Generate a central types file with all paths (mutable for React compatibility)
echo "  📝 Generating central API types..."
npx openapi-typescript openapi.json \
    -o apps/admin/src/types/api.generated.ts \
    --alphabetize \
    --export-type

# Generate feature-specific types without problematic flags
echo -e "${YELLOW}🏗️  Generating types for each feature...${NC}"

# Auth types
echo "  📝 Generating auth types..."
npx openapi-typescript openapi.json \
    -o apps/admin/src/features/auth/model/generated-types.ts \
    --alphabetize \
    --export-type

# Approvals types
echo "  📝 Generating approvals types..."
npx openapi-typescript openapi.json \
    -o apps/admin/src/features/approvals/model/generated-types.ts \
    --alphabetize \
    --export-type

# Projects types
echo "  📝 Generating projects types..."
npx openapi-typescript openapi.json \
    -o apps/admin/src/features/projects/model/generated-types.ts \
    --alphabetize \
    --export-type

# AOP types
echo "  📝 Generating AOP types..."
npx openapi-typescript openapi.json \
    -o apps/admin/src/features/aop/model/generated-types.ts \
    --alphabetize \
    --export-type

# Proposals types
echo "  📝 Generating proposals types..."
npx openapi-typescript openapi.json \
    -o apps/admin/src/features/proposals/model/generated-types.ts \
    --alphabetize \
    --export-type

echo -e "${GREEN}✅ Type generation complete!${NC}"
echo -e "${BLUE}Generated files:${NC}"
echo "  ✓ apps/admin/src/types/api.generated.ts"
echo "  ✓ apps/admin/src/features/auth/model/generated-types.ts"
echo "  ✓ apps/admin/src/features/approvals/model/generated-types.ts"
echo "  ✓ apps/admin/src/features/projects/model/generated-types.ts"
echo "  ✓ apps/admin/src/features/aop/model/generated-types.ts"
echo "  ✓ apps/admin/src/features/proposals/model/generated-types.ts"

echo -e "${GREEN}✅ All types generated successfully!${NC}"
