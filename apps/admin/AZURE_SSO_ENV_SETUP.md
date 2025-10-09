# Azure SSO Environment Variables Setup

This document describes the environment variables required for Azure SSO authentication.

## Required Environment Variables

### Azure AD Configuration

Add these variables to your `.env.local` file:

```bash
# Azure Application (client) ID
# Get from: Azure Portal > Azure Active Directory > App Registrations > Your App
NEXT_PUBLIC_AZURE_CLIENT_ID="your-client-id-here"

# Azure Directory (tenant) ID  
# Get from: Azure Portal > Azure Active Directory > App Registrations > Your App
NEXT_PUBLIC_AZURE_TENANT_ID="your-tenant-id-here"
```

### Application URLs

```bash
# Base URL for your application
# Development: http://localhost:3000
# Production: https://your-domain.com
NEXT_PUBLIC_BASE_URL="http://localhost:3000"

# API Backend URL (defaults to http://localhost:8000/api/v1)
NEXT_PUBLIC_API_URL="http://localhost:8000/api/v1"
```

### Optional: Custom Redirect Paths

These have sensible defaults but can be customized:

```bash
# Azure OAuth redirect path (default: /auth/redirect)
NEXT_PUBLIC_AZURE_REDIRECT_PATH="/auth/redirect"

# Post-logout redirect path (default: /auth/signin)  
NEXT_PUBLIC_AZURE_LOGOUT_PATH="/auth/signin"
```

## Azure AD App Registration Setup

### 1. Register Redirect URIs

In your Azure AD App Registration, add these redirect URIs:

**Authentication > Platform configurations > Single-page application:**
- `{BASE_URL}/auth/redirect` (e.g., `http://localhost:3000/auth/redirect`)

**Logout URL:**
- `{BASE_URL}/auth/signin` (e.g., `http://localhost:3000/auth/signin`)

### 2. Required API Permissions

Ensure these permissions are granted:
- `openid` - Sign in and read user profile
- `profile` - View users' basic profile
- `email` - View users' email address
- `User.Read` - Sign in and read user profile

### 3. Enable ID Tokens

**Authentication > Implicit grant and hybrid flows:**
- ✅ ID tokens (used for implicit and hybrid flows)

## Backend Configuration

Your backend API must:
1. Have an endpoint at `/api/v1/auth/callback` to handle Azure token exchange
2. Validate Azure ID tokens
3. Return user data and application tokens

## Complete Example `.env.local`

```bash
# Application
NEXT_PUBLIC_APP_NAME="Beezops Admin"
NEXT_PUBLIC_APP_TYPE="admin"
NEXT_PUBLIC_API_URL="http://localhost:8000/api/v1"
NEXT_PUBLIC_AUTH_ENABLED="true"

# Azure SSO - REQUIRED
NEXT_PUBLIC_AZURE_CLIENT_ID="0acf4d56-e298-47a0-a0de-a2b4b78bdb69"
NEXT_PUBLIC_AZURE_TENANT_ID="4560f567-bd87-4ab4-9122-16a16b37f210"
NEXT_PUBLIC_BASE_URL="http://localhost:3000"

# Optional overrides
NEXT_PUBLIC_AZURE_REDIRECT_PATH="/auth/redirect"
NEXT_PUBLIC_AZURE_LOGOUT_PATH="/auth/signin"
```

## Troubleshooting

### Error: "AZURE_CLIENT_ID not set"
- Ensure you've added `NEXT_PUBLIC_AZURE_CLIENT_ID` to your `.env.local`
- Restart your dev server after adding environment variables

### Error: "Azure SSO is not configured"  
- Your backend doesn't have Azure SSO enabled
- Contact your backend administrator

### Error: "Redirect URI mismatch"
- The redirect URI in Azure AD doesn't match your `BASE_URL + REDIRECT_PATH`
- Update the redirect URI in Azure Portal

### Error: "Azure token validation failed"
- Your Azure token couldn't be validated by the backend
- Check that your client ID and tenant ID are correct
- Ensure backend is configured with the same Azure AD app

## Development vs Production

### Development
```bash
NEXT_PUBLIC_BASE_URL="http://localhost:3000"
```
Azure redirect: `http://localhost:3000/auth/redirect`

### Production  
```bash
NEXT_PUBLIC_BASE_URL="https://admin.yourcompany.com"
```
Azure redirect: `https://admin.yourcompany.com/auth/redirect`

## Security Notes

1. **Never commit** `.env.local` to version control
2. Use different Azure AD apps for development and production
3. All `NEXT_PUBLIC_*` variables are exposed to the browser - don't put secrets there
4. Keep your Azure client secret (if using confidential client) on the backend only

