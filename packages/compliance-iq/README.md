# @synteraiq/compliance-iq

ComplianceIQ package for SynteraIQ platform - providing compliance-related functionality and UI components.

## 📦 Installation

### Prerequisites

1. **GitHub Personal Access Token (PAT)**
   - Go to [GitHub Settings → Developer settings → Personal access tokens](https://github.com/settings/tokens)
   - Generate a new token (classic) with the following scopes:
     - `read:packages` - to download packages
     - `write:packages` - to publish packages (only for maintainers)
   - Save your token securely

2. **Configure npm authentication**
   
   Create a `.npmrc` file in your project root:
   ```bash
   @synteraiq:registry=https://npm.pkg.github.com
   //npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
   ```

3. **Set environment variable**
   ```bash
   # Linux/Mac
   export GITHUB_TOKEN=your_token_here
   
   # Windows (PowerShell)
   $env:GITHUB_TOKEN="your_token_here"
   
   # Or add to your .env file
   GITHUB_TOKEN=your_token_here
   ```

### Install the package

```bash
npm install @synteraiq/compliance-iq
```

## 🚀 Vercel Deployment (Next.js Apps)

When deploying a Next.js app that uses this private package to Vercel, you need to configure authentication for the build process.

### Method 1: Using NPM_TOKEN (Recommended)

1. **Add `.npmrc` to your Next.js project root:**
   ```bash
   @synteraiq:registry=https://npm.pkg.github.com
   //npm.pkg.github.com/:_authToken=${NPM_TOKEN}
   ```

2. **Configure Vercel Environment Variable:**
   - Go to your Vercel project settings
   - Navigate to Settings → Environment Variables
   - Add a new variable:
     - Name: `NPM_TOKEN`
     - Value: Your GitHub Personal Access Token
     - Environment: Production, Preview, Development

3. **Commit `.npmrc` to your repository**
   - Unlike local development, commit this file for Vercel builds
   - The `${NPM_TOKEN}` will be replaced during build

### Method 2: Using Install Command

1. **Configure Vercel Environment Variable:**
   - Add `NPM_TOKEN` as described above

2. **Override the Install Command in Vercel:**
   - Go to Settings → General → Build & Development Settings
   - Set Install Command to:
   ```bash
   echo "@synteraiq:registry=https://npm.pkg.github.com" >> .npmrc && echo "//npm.pkg.github.com/:_authToken=${NPM_TOKEN}" >> .npmrc && npm install
   ```

### Method 3: Using GitHub Actions (For GitHub Integration)

If your repository is on GitHub and connected to Vercel:

1. **Create a GitHub Secret:**
   - Go to your repository Settings → Secrets and variables → Actions
   - Add `NPM_TOKEN` with your GitHub PAT

2. **Add `.npmrc` with GitHub Actions syntax:**
   ```bash
   @synteraiq:registry=https://npm.pkg.github.com
   //npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
   ```

3. **Configure Vercel to use GitHub Secret:**
   - In Vercel, set environment variable:
     - Name: `NODE_AUTH_TOKEN`
     - Value: Your GitHub PAT

### Troubleshooting Vercel Builds

**Build fails with 401 Unauthorized:**
- Verify `NPM_TOKEN` is set in Vercel environment variables
- Check token has `read:packages` scope
- Ensure token hasn't expired

**Build fails with 404 Not Found:**
- Confirm package is published to GitHub Packages
- Verify the package name is correct
- Check organization visibility settings

**Environment Variable Not Found:**
- Make sure variable is added to all environments (Production, Preview, Development)
- Redeploy after adding environment variables
- Check variable name matches exactly (case-sensitive)

### Example Next.js Setup

**`.npmrc` in your Next.js project:**
```
@synteraiq:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NPM_TOKEN}
```

**`package.json`:**
```json
{
  "dependencies": {
    "@synteraiq/compliance-iq": "^1.0.0",
    "next": "^14.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  }
}
```

**Using in your Next.js app:**
```tsx
// app/page.tsx or pages/index.tsx
import { TestComponent, client } from '@synteraiq/compliance-iq';

export default function HomePage() {
  return (
    <div>
      <TestComponent />
    </div>
  );
}
```

## 🚀 Usage

```typescript
import { client, TestComponent } from '@synteraiq/compliance-iq';

// Use the client
const apiClient = client();

// Use UI components
function App() {
  return <TestComponent />;
}
```

## 📝 Development

### Setup

```bash
# Install dependencies
npm install

# Start development mode (with watch)
npm run dev

# Build the package
npm run build

# Type check
npm run type-check

# Lint (if configured)
npm run lint
```

### Project Structure

```
packages/compliance-iq/
├── src/
│   ├── client/         # API client functions
│   │   └── client.ts
│   └── ui/            # UI components
│       └── TestComponent/
│           └── index.tsx
├── dist/              # Built files (generated)
├── index.ts           # Main export file
├── package.json
├── tsconfig.json
└── README.md
```

## 🚢 Release Process

### For Maintainers Only

#### 1. Ensure you have publish access
- Your GitHub PAT needs `write:packages` scope
- You must be a member of the SynteraIQ organization with package write permissions

#### 2. Update version

```bash
# Patch version (1.0.0 → 1.0.1)
npm run version:patch

# Minor version (1.0.0 → 1.1.0)
npm run version:minor

# Major version (1.0.0 → 2.0.0)
npm run version:major

# Or specify exact version
npm version 1.2.3
```

#### 3. Build and test

```bash
# Clean previous builds
npm run clean

# Build the package
npm run build

# Run type checking
npm run type-check
```

#### 4. Publish to GitHub Packages

```bash
# Publish to GitHub Packages
npm run release

# Or manually
npm publish
```

#### 5. Create a Git tag (optional but recommended)

```bash
git add .
git commit -m "chore: release v$(node -p "require('./package.json').version")"
git tag v$(node -p "require('./package.json').version")
git push origin main --tags
```

### Release Checklist

- [ ] All tests passing
- [ ] Type checking passes (`npm run type-check`)
- [ ] Version bumped appropriately
- [ ] CHANGELOG updated (if maintained)
- [ ] Built successfully (`npm run build`)
- [ ] GitHub token configured with `write:packages` scope
- [ ] Published to GitHub Packages
- [ ] Git tag created and pushed

## 🔧 Troubleshooting

### Authentication Issues

If you get `401 Unauthorized` errors:

1. Verify your token has the correct scopes
2. Check token hasn't expired
3. Ensure `.npmrc` is configured correctly
4. Token is set in environment: `echo $GITHUB_TOKEN`

### 404 Not Found

If package not found when installing:

1. Ensure package has been published
2. Check you have read access to the repository
3. Verify organization name is correct: `@synteraiq`

### Build Issues

If build fails:

1. Clean dist folder: `npm run clean`
2. Check TypeScript errors: `npm run type-check`
3. Ensure all dependencies installed: `npm install`

## 📄 License

Private package - SynteraIQ internal use only.

## 🤝 Contributing

This is an internal package. For questions or issues, please contact the platform team or create an issue in the [synteraiq-ui repository](https://github.com/SynteraIQ/synteraiq-ui).