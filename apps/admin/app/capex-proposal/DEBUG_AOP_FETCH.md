# Debugging AOP Projects Fetch Issue

## Problem
The AOP projects dropdown is not populating when selecting "Budgeted" category.

## Checklist

### 1. Backend API Check
The endpoint exists at `/capex/aop/projects-for-proposals` and returns:
```json
{
  "success": true,
  "projects": [
    {
      "id": "uuid",
      "project_name": "Project Name",
      "department": "Department",
      "budget_amount": 100000,
      "budget_available": 100000,
      // ... other fields
    }
  ]
}
```

### 2. Frontend Debugging Steps

1. **Check Browser Console**
   - Open browser DevTools (F12)
   - Look for any red error messages
   - Check Network tab for the API call

2. **Common Issues**
   - **No Projects in Database**: The API returns empty array
   - **Authentication Error**: Token might be invalid
   - **CORS Error**: Backend not allowing frontend origin
   - **Wrong API URL**: Check `NEXT_PUBLIC_API_URL` in .env

### 3. Quick Debug Code

Add this to your `page.tsx` after line 60 (in fetchAOPProjects):

```typescript
console.log('API URL:', env.API_URL);
console.log('Full URL:', `${env.API_URL}/capex/aop/projects-for-proposals`);
console.log('Token:', token ? 'Token exists' : 'No token');
```

And after line 71:

```typescript
console.log('Response data:', data);
console.log('Projects array:', data.projects);
```

### 4. Test the API Directly

```bash
# Get a token first
curl -X POST http://localhost:5002/auth/test-token \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}'

# Use the token to test the endpoint
curl http://localhost:5002/capex/aop/projects-for-proposals \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 5. Check Database

If the API returns empty projects array, you need to:
1. Upload AOP data through the UI
2. Or seed some test data in the database

### 6. Fix Implementation

If the issue is that there are no projects, you can:
1. Go to the "Upload AOP" page in the UI
2. Upload an Excel file with AOP projects
3. Or manually create test data

## Quick Fix

If you need to test immediately, you can temporarily mock the data by modifying `fetchAOPProjects`:

```typescript
// Temporary mock data for testing
if (data.projects && data.projects.length === 0) {
  setAopProjects([
    {
      id: '1',
      project_name: 'Test Project 1',
      department: 'IT',
      budget_amount: 50000,
      budget_available: 50000
    },
    {
      id: '2',
      project_name: 'Test Project 2',
      department: 'Finance',
      budget_amount: 75000,
      budget_available: 75000
    }
  ]);
  console.log('Using mock data for testing');
} else {
  setAopProjects(data.projects);
}
```

This will help you test the UI while you fix the data issue.