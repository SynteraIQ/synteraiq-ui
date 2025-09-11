# Backend Authentication Implementation Guide

## Overview
This guide outlines the required backend changes to implement a lightweight, efficient authentication flow that separates token generation from user data fetching. The approach is simple: update the existing `/auth/login` endpoint to return only tokens, without any versioning complexity.

## Current Problem
The login endpoint returns too much data (user info, roles, permissions, account details, workspace info), making the login response heavy and slow.

## Proposed Solution
Split authentication into two phases:
1. **Login** - Returns only tokens (fast)
2. **User Details** - Fetches user data separately (can be cached)

## API Endpoints

### 1. POST /auth/login (Lightweight)
**Purpose**: Authenticate user and return tokens only

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "Bearer",
  "expires_in": 1800  // 30 minutes in seconds
}
```

**Implementation Notes:**
- Only validate credentials and generate tokens
- Do NOT fetch user details, roles, or account info
- Keep response minimal for fastest possible login
- Return standard OAuth2 token response format

### 2. GET /auth/me (User Details)
**Purpose**: Fetch authenticated user's complete profile

**Headers:**
```
Authorization: Bearer {access_token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "user_123",
    "email": "user@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "account_id": "acc_456",
    "account_slug": "acme-corp",
    "account_name": "Acme Corporation",
    "account_status": "active",
    "workspace_id": "ws_789",
    "roles": ["viewer"],  // Always include at least one role
    "permissions": ["read:projects", "read:reports"],
    "accounts": [
      {
        "id": "acc_456",
        "name": "Acme Corporation",
        "slug": "acme-corp",
        "status": "active"
      }
    ]
  },
  "message": "User details retrieved successfully",
  "timestamp": "2025-01-08T10:30:00Z"
}
```

**Implementation Notes:**
- This endpoint is already called after token refresh
- Can be cached for better performance
- Must always return at least one role (e.g., "viewer")

### 3. POST /auth/refresh (Token Refresh)
**Purpose**: Refresh access token using refresh token

**Request:**
```json
{
  "refresh_token": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "expires_in": 1800  // 30 minutes in seconds
}
```

### 4. POST /auth/signup (With Default Role)
**Purpose**: Create new account and user with default viewer role

**Request:**
```json
{
  "email": "newuser@example.com",
  "password": "SecurePassword123",
  "first_name": "Jane",
  "last_name": "Smith",
  "country": "USA",
  "currency": "USD",
  "timezone": "America/New_York",
  "language": "en-US"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "Bearer",
  "expires_in": 1800
}
```

**Implementation Notes:**
- Create account, user, and assign default "viewer" role automatically
- Return only tokens (same as login)
- Frontend will call /auth/me to get user details

## Backend Changes Required

### 1. Update Existing Login Endpoint
```python
@router.post("/auth/login")  # Same endpoint, just lighter response
async def login(credentials: LoginRequest):
    # Validate credentials
    user = authenticate_user(credentials.email, credentials.password)
    if not user:
        raise HTTPException(401, "Invalid credentials")
    
    # Generate tokens
    access_token = create_access_token(user.id)
    refresh_token = create_refresh_token(user.id)
    
    # Return ONLY tokens (remove user data, roles, account info, etc.)
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "Bearer",
        "expires_in": 1800
    }
```

### 2. Ensure Default Role Assignment
```python
@router.post("/auth/signup")
async def signup(request: SignupRequest):
    # Create account and user
    account = create_account(...)
    user = create_user(...)
    
    # IMPORTANT: Always assign default viewer role
    assign_role(user.id, "viewer")
    
    # Generate tokens
    access_token = create_access_token(user.id)
    refresh_token = create_refresh_token(user.id)
    
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "Bearer",
        "expires_in": 1800
    }
```

### 3. Optimize /auth/me Endpoint
```python
@router.get("/auth/me")
@requires_auth
async def get_current_user(user_id: str = Depends(get_current_user_id)):
    # Fetch user with all related data in single query
    user_data = db.query("""
        SELECT u.*, a.*, r.name as role_name
        FROM users u
        JOIN accounts a ON u.account_id = a.id
        JOIN user_roles ur ON ur.user_id = u.id
        JOIN roles r ON r.id = ur.role_id
        WHERE u.id = ?
    """, user_id)
    
    # Cache this response for better performance
    return format_user_response(user_data)
```

## Migration Strategy

### Phase 1: Backend Changes
1. Update existing `/auth/login` endpoint to return only tokens
2. Ensure all users have at least one role (run migration script if needed)
3. Deploy backend changes first

### Phase 2: Frontend Deployment
1. Frontend already updated to handle lightweight login
2. Deploy frontend changes
3. Test thoroughly with both new and existing users

## Benefits

1. **Faster Login**: ~70% reduction in login response time
2. **Better Separation**: Auth tokens vs user data
3. **Improved Caching**: User details can be cached separately
4. **Reduced Complexity**: Simpler login endpoint
5. **Standard Compliance**: Follows OAuth2 patterns

## Testing Checklist

- [ ] Login returns only tokens
- [ ] /auth/me returns complete user data
- [ ] New users automatically get "viewer" role
- [ ] Token refresh works correctly
- [ ] Frontend can login and fetch user details
- [ ] No users exist without roles
- [ ] Performance improvement measurable

## Security Considerations

1. **Token Expiry**: Keep access tokens short-lived (30 minutes)
2. **Refresh Tokens**: Should be rotated on use
3. **Rate Limiting**: Apply to login endpoint to prevent brute force
4. **HTTPS Only**: All auth endpoints must use HTTPS
5. **CORS**: Configure properly for your frontend domain

## Example Implementation (Python/FastAPI)

```python
from fastapi import FastAPI, Depends, HTTPException
from datetime import datetime, timedelta
import jwt

app = FastAPI()

# Token configuration
ACCESS_TOKEN_EXPIRE_MINUTES = 30
REFRESH_TOKEN_EXPIRE_DAYS = 7
SECRET_KEY = "your-secret-key"
ALGORITHM = "HS256"

def create_access_token(user_id: str) -> str:
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    payload = {
        "sub": user_id,
        "exp": expire,
        "type": "access"
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

def create_refresh_token(user_id: str) -> str:
    expire = datetime.utcnow() + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    payload = {
        "sub": user_id,
        "exp": expire,
        "type": "refresh"
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

@app.post("/auth/login")  # UPDATED: Same endpoint, just returns tokens
async def login(email: str, password: str):
    # Authenticate user
    user = authenticate_user(email, password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Generate tokens
    access_token = create_access_token(user.id)
    refresh_token = create_refresh_token(user.id)
    
    # Return ONLY tokens (no user data, no roles, no account info)
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "Bearer",
        "expires_in": ACCESS_TOKEN_EXPIRE_MINUTES * 60
    }

@app.get("/auth/me")
async def get_current_user(current_user_id: str = Depends(get_current_user_id)):
    # Fetch complete user data
    user = get_user_with_details(current_user_id)
    
    # Ensure user has at least one role
    if not user.roles:
        assign_default_role(current_user_id, "viewer")
        user.roles = ["viewer"]
    
    return {
        "success": True,
        "data": user.dict(),
        "message": "User details retrieved successfully",
        "timestamp": datetime.utcnow().isoformat()
    }
```

## Questions to Consider

1. **Cache Strategy**: How long should user details be cached?
2. **Role Hierarchy**: What's the default role for new users?
3. **Multi-Account**: How to handle users with multiple accounts?
4. **Session Management**: How to handle concurrent sessions?
5. **Token Rotation**: Should refresh tokens be rotated on use?

## Contact

For questions about this implementation, please contact the frontend team.