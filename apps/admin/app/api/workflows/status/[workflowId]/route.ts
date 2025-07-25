import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Extract workflowId from the URL
    const url = new URL(request.url);
    const pathParts = url.pathname.split('/');
    const workflowId = pathParts[pathParts.length - 1];

    if (!workflowId) {
      return NextResponse.json(
        { success: false, error: 'Workflow ID is required' },
        { status: 400 }
      );
    }

    // Get authentication token
    const tokenResponse = await fetch('/api/auth/test-token?email=test@example.com', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (!tokenResponse.ok) {
      throw new Error('Failed to get authentication token');
    }

    const tokenData = await tokenResponse.json();
    const token = tokenData.token;

    // Call the backend to get workflow status
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
    const response = await fetch(`${backendUrl}/temporal/capex/status/${workflowId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.ok) {
      const data = await response.json();
      return NextResponse.json(data);
    } else {
      const errorData = await response.json();
      return NextResponse.json(
        { success: false, error: errorData.detail || 'Failed to get workflow status' },
        { status: response.status }
      );
    }
  } catch (error) {
    console.error('Error getting workflow status:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
} 