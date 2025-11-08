/**
 * Test utility to debug notification API
 * Run this in browser console to diagnose issues
 */

export async function testNotificationAPI() {
  console.group('🧪 Notification API Diagnostic');
  
  // 1. Check token
  const token = localStorage.getItem('access_token');
  console.log('1️⃣ Token exists:', !!token);
  if (token) {
    console.log('   Token preview:', token.substring(0, 20) + '...');
  }
  
  // 2. Test backend health
  console.log('\n2️⃣ Testing backend health...');
  try {
    const healthRes = await fetch('http://localhost:8000/health');
    console.log('   Backend health:', healthRes.status, await healthRes.json());
  } catch (err) {
    console.error('   ❌ Backend not reachable:', err);
  }
  
  // 3. Test CORS
  console.log('\n3️⃣ Testing CORS...');
  try {
    const corsRes = await fetch('http://localhost:8000/health', {
      method: 'OPTIONS',
      headers: {
        'Origin': 'http://localhost:3000',
        'Access-Control-Request-Method': 'GET',
      }
    });
    console.log('   CORS preflight:', corsRes.status);
    console.log('   CORS headers:', corsRes.headers.get('Access-Control-Allow-Origin'));
  } catch (err) {
    console.error('   ❌ CORS test failed:', err);
  }
  
  // 4. Test notifications endpoint
  console.log('\n4️⃣ Testing notifications endpoint...');
  if (token) {
    try {
      const notifRes = await fetch('http://localhost:8000/api/v1/core/notifications?page=1&page_size=50', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      });
      console.log('   Status:', notifRes.status);
      if (notifRes.ok) {
        const data = await notifRes.json();
        console.log('   ✅ Success! Notifications:', data.notifications?.length);
        console.log('   Unread count:', data.unread_count);
      } else {
        console.error('   ❌ Failed:', await notifRes.text());
      }
    } catch (err) {
      console.error('   ❌ Request failed:', err);
    }
  } else {
    console.log('   ⚠️  Skipped - no token');
  }
  
  console.groupEnd();
  console.log('\n✅ Diagnostic complete!');
}

// Auto-run if in browser console
if (typeof window !== 'undefined') {
  (window as Window & { testNotificationAPI: typeof testNotificationAPI }).testNotificationAPI = testNotificationAPI;
  console.log('💡 Run testNotificationAPI() in console to diagnose issues');
}

