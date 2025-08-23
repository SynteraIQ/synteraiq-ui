#!/bin/bash

# Generate TypeScript types from OpenAPI spec
# Usage: ./scripts/generate-types.sh [api-url]

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Get API URL from argument, environment variable, or use default
API_URL="${1:-${API_URL:-http://localhost:8000}}"

echo -e "${YELLOW}Generating TypeScript types from OpenAPI spec...${NC}"
echo "API URL: $API_URL"

# Check if API is reachable
if ! curl -s -f -o /dev/null "$API_URL/openapi.json"; then
    echo -e "${RED}Error: Cannot reach API at $API_URL${NC}"
    echo "Please ensure the backend is running or provide a different URL:"
    echo "  API_URL=http://your-api-url npm run generate:types"
    echo "  or"
    echo "  ./scripts/generate-types.sh http://your-api-url"
    exit 1
fi

# Download OpenAPI spec
echo "Downloading OpenAPI spec..."
curl -s "$API_URL/openapi.json" > openapi.json

# Generate types for each feature
echo "Generating TypeScript types..."

# Auth types
npx openapi-typescript openapi.json \
    -o apps/admin/src/features/auth/model/generated-types.ts \
    --alphabetize \
    --export-type

# Future: Add other features here
# npx openapi-typescript openapi.json \
#     -o apps/admin/src/features/proposals/model/generated-types.ts \
#     --path-params-as-types \
#     --filter-paths "/api/v1/proposals/*"

echo -e "${GREEN}✓ Types generated successfully!${NC}"
echo "Generated files:"
echo "  - apps/admin/src/features/auth/model/generated-types.ts"