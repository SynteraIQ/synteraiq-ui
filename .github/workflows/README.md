# GitHub Actions Docker Build & Push

This workflow automatically builds and pushes Docker images for the SynteraIQ UI applications to GitHub Container Registry (ghcr.io).

## Apps Built

- **admin**: Admin dashboard UI (`ghcr.io/synteraiq/ui-admin`)
- **website**: Public website UI (`ghcr.io/synteraiq/ui-website`)

## Automatic Triggers

The workflow runs automatically on:
- Push to `main` or `develop` branches
- Version tags (e.g., `v1.0.0`, `1.0.0`)
- Pull requests (build only, no push)

## Manual Trigger

You can manually trigger the workflow from GitHub Actions tab:

1. Go to Actions → "Build and Push Docker Images"
2. Click "Run workflow"
3. Configure options:
   - **tag**: Custom Docker tag (default: `latest`)
   - **app_names**: Which apps to build
     - `all` - Build both apps (default)
     - `admin` - Build admin only
     - `website` - Build website only
     - `admin,website` - Build specific apps

## Image Tags

Images are tagged with:
- Branch name (e.g., `main`, `develop`)
- Version from git tags (e.g., `1.0.0`, `1.0`, `1`)
- SHA-based tags (e.g., `main-abc1234`)
- Custom tag from manual trigger
- `latest` for main branch

## Usage Examples

### Pull Latest Images

```bash
# Admin UI
docker pull ghcr.io/synteraiq/ui-admin:latest

# Website UI
docker pull ghcr.io/synteraiq/ui-website:latest
```

### Docker Compose

```yaml
version: '3.8'

services:
  admin:
    image: ghcr.io/synteraiq/ui-admin:latest
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=https://api.synteraiq.com

  website:
    image: ghcr.io/synteraiq/ui-website:latest
    ports:
      - "3001:3000"
    environment:
      - NEXT_PUBLIC_API_URL=https://api.synteraiq.com
```

### Run Specific Version

```bash
# Run version 1.0.15
docker run -p 3000:3000 ghcr.io/synteraiq/ui-admin:1.0.15

# Run from develop branch
docker run -p 3000:3000 ghcr.io/synteraiq/ui-admin:develop
```

## Permissions

The workflow requires:
- `contents: read` - To checkout code
- `packages: write` - To push to GitHub Container Registry

These are automatically configured when using `GITHUB_TOKEN`.

## Multi-Platform Support

Images are built for:
- `linux/amd64` (Intel/AMD processors)
- `linux/arm64` (Apple Silicon, ARM servers)

## Build Cache

The workflow uses GitHub Actions cache to speed up builds:
- Docker layer caching
- BuildKit cache optimization

## Troubleshooting

### Manual Build Failed
- Check the APP_NAME is correct (`admin` or `website`)
- Verify the Dockerfile exists and has APP_NAME build arg

### Push Permission Denied
- Ensure the repository has GitHub Packages enabled
- Check workflow has `packages: write` permission

### Image Not Found
- Images are at `ghcr.io/synteraiq/ui-{app}` not `ghcr.io/synteraiq/{app}`
- Use correct app name: `ui-admin` or `ui-website`