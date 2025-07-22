# 🚀 Beezops UI - Render Deployment Guide

This guide explains how to deploy the Beezops UI applications to Render for production.

## 📋 Prerequisites

- Render account (free tier available)
- Git repository access
- Backend API deployed and accessible

## 🏗️ Deployment Strategy

We'll deploy each app separately on Render:

1. **Admin App** - Internal admin interface
2. **Website App** - Marketing site
3. **Runtime App** - End-user application

## 🔧 Render Service Configuration

### 1. Admin App Deployment

**Service Type**: Web Service
**Name**: `synteraiq-admin`
**Repository**: Your Git repository
**Branch**: `main` (or your production branch)

**Build Command**:

```bash
cd synteraiq-ui && npm install && npm run build:admin
```

**Start Command**:

```bash
cd synteraiq-ui && npm run start:admin
```

**Environment Variables**:

```
NODE_ENV=production
NEXT_PUBLIC_API_BASE_URL=https://your-backend-api.onrender.com
NEXT_PUBLIC_APP_ENV=production
```

### 2. Website App Deployment

**Service Type**: Web Service
**Name**: `synteraiq-website`
**Repository**: Your Git repository
**Branch**: `main`

**Build Command**:

```bash
cd synteraiq-ui && npm install && npm run build:website
```

**Start Command**:

```bash
cd synteraiq-ui && npm run start:website
```

**Environment Variables**:

```
NODE_ENV=production
NEXT_PUBLIC_API_BASE_URL=https://your-backend-api.onrender.com
NEXT_PUBLIC_APP_ENV=production
```

### 3. Runtime App Deployment

**Service Type**: Web Service
**Name**: `synteraiq-runtime`
**Repository**: Your Git repository
**Branch**: `main`

**Build Command**:

```bash
cd synteraiq-ui && npm install && npm run build:runtime
```

**Start Command**:

```bash
cd synteraiq-ui && npm run start:runtime
```

**Environment Variables**:

```
NODE_ENV=production
NEXT_PUBLIC_API_BASE_URL=https://your-backend-api.onrender.com
NEXT_PUBLIC_APP_ENV=production
```

## 📦 Build Configuration

### Package.json Scripts

Ensure your `package.json` has these scripts:

```json
{
  "scripts": {
    "build:admin": "turbo run build --filter=admin",
    "build:website": "turbo run build --filter=website",
    "build:runtime": "turbo run build --filter=runtime",
    "start:admin": "cd apps/admin && npm start",
    "start:website": "cd apps/website && npm start",
    "start:runtime": "cd apps/runtime && npm start"
  }
}
```

### Turbo Configuration

Your `turbo.json` should include:

```json
{
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": [".next/**", "!.next/cache/**"]
    },
    "start": {
      "cache": false
    }
  }
}
```

## 🌐 Domain Configuration

### Custom Domains

For each app, configure custom domains in Render:

- **Admin**: `admin.yourdomain.com`
- **Website**: `yourdomain.com` or `www.yourdomain.com`
- **Runtime**: `app.yourdomain.com`

### SSL Certificates

Render automatically provides SSL certificates for custom domains.

## 🔒 Environment Variables

### Production Environment Variables

Set these in Render for each service:

```bash
# Required
NODE_ENV=production
NEXT_PUBLIC_API_BASE_URL=https://your-backend-api.onrender.com
NEXT_PUBLIC_APP_ENV=production

# Optional
NEXT_PUBLIC_GA_ID=your-google-analytics-id
NEXT_PUBLIC_SENTRY_DSN=your-sentry-dsn
```

### Backend API Configuration

Make sure your backend API is deployed and accessible at the URL specified in `NEXT_PUBLIC_API_BASE_URL`.

## 🚀 Deployment Steps

### Step 1: Prepare Repository

1. Ensure all apps build successfully locally:

```bash
cd synteraiq-ui
npm run build:admin
npm run build:website
npm run build:runtime
```

2. Commit and push your changes:

```bash
git add .
git commit -m "Prepare for Render deployment"
git push origin main
```

### Step 2: Create Render Services

1. **Admin App**:
   - Go to Render Dashboard
   - Click "New +" → "Web Service"
   - Connect your repository
   - Configure as specified above

2. **Website App**:
   - Repeat the process for website app
   - Use different service name and configuration

3. **Runtime App**:
   - Repeat the process for runtime app
   - Use different service name and configuration

### Step 3: Configure Environment Variables

For each service, add the environment variables in the Render dashboard.

### Step 4: Deploy

1. Render will automatically build and deploy on first setup
2. Monitor the build logs for any issues
3. Test each application after deployment

## 🔍 Monitoring and Debugging

### Build Logs

Check build logs in Render dashboard for:

- Dependency installation issues
- Build errors
- Environment variable problems

### Runtime Logs

Monitor runtime logs for:

- Application errors
- API connection issues
- Performance problems

### Health Checks

Each app should have a health check endpoint:

- Admin: `https://admin.yourdomain.com/api/health`
- Website: `https://yourdomain.com/api/health`
- Runtime: `https://app.yourdomain.com/api/health`

## 🔄 Continuous Deployment

### Automatic Deployments

Render automatically deploys when you push to your main branch.

### Manual Deployments

You can trigger manual deployments from the Render dashboard.

### Deployment Notifications

Configure webhooks or email notifications for deployment status.

## 🚨 Troubleshooting

### Common Issues

#### Build Failures

```bash
# Check if builds work locally
npm run build:admin
npm run build:website
npm run build:runtime
```

#### Environment Variables

- Verify all required environment variables are set
- Check for typos in variable names
- Ensure API URLs are correct

#### API Connection Issues

- Verify backend API is deployed and accessible
- Check CORS configuration on backend
- Test API endpoints directly

### Performance Optimization

#### Build Optimization

- Use Turbo caching for faster builds
- Optimize bundle sizes
- Enable compression

#### Runtime Optimization

- Enable Next.js optimizations
- Use CDN for static assets
- Implement caching strategies

## 📊 Analytics and Monitoring

### Google Analytics

Add your GA ID to environment variables for tracking.

### Error Monitoring

Consider adding Sentry or similar for error tracking.

### Performance Monitoring

Use Render's built-in monitoring or add custom solutions.

## 🔐 Security Considerations

### Environment Variables

- Never commit sensitive data to repository
- Use Render's secure environment variable storage
- Rotate secrets regularly

### API Security

- Ensure backend API has proper authentication
- Use HTTPS for all communications
- Implement rate limiting

## 📈 Scaling

### Auto-scaling

Render provides auto-scaling based on traffic.

### Manual Scaling

You can manually adjust resources in the dashboard.

### Cost Optimization

- Monitor usage and costs
- Optimize resource allocation
- Use appropriate instance types

---

## 🎉 Deployment Complete!

Your Beezops UI applications are now deployed on Render and ready for production use.

### Next Steps

1. Test all applications thoroughly
2. Set up monitoring and alerts
3. Configure custom domains
4. Set up CI/CD pipelines
5. Document deployment procedures

**Happy deploying! 🚀**
