import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email') || 'test@example.com';

    // For development, create a mock test token instead of calling backend API
    const mockTestToken = `test-token-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const mockUser = {
      user_id: `test-user-${Date.now()}`,
      id: `test-user-${Date.now()}`, // Backend compatibility
      email: email,
      first_name: 'Test',
      last_name: 'User',
      tier: 'tier_2', // Full functionality for testing
      account_id: 'test-account-123',
      account_slug: 'test-account',
      organization_id: 'test-org-456',
      organization_slug: 'test-org',
      roles: ['admin', 'user']
    };

    // Try to call the backend first, but fallback to mock if it fails
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
    
    try {
      // Create abort controller for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(`${backendUrl}/auth/test-token?email=${email}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        return NextResponse.json(data);
      } else {
        throw new Error(`Backend responded with ${response.status}`);
      }
    } catch (backendError) {
      console.log('Backend unavailable, using mock test token:', backendError);
      
      // Return mock response when backend is not available
      return NextResponse.json({
        success: true,
        token: mockTestToken,
        user: mockUser,
        message: 'Mock test token generated (backend unavailable)'
      });
    }
  } catch (error) {
    console.error('Error getting test token:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
} 