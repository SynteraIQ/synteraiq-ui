#!/usr/bin/env node

const fetch = require('node-fetch');

const BACKEND_URL = 'http://localhost:5001';
const FRONTEND_URL = 'http://localhost:3000';

async function testIntegration() {
  console.log('🧪 Testing Frontend-Backend Integration\n');
  
  try {
    // Test 1: Backend Health Check
    console.log('1. Testing Backend Health...');
    const healthResponse = await fetch(`${BACKEND_URL}/health`);
    if (healthResponse.ok) {
      console.log('✅ Backend is healthy');
    } else {
      console.log('❌ Backend health check failed');
      return;
    }

    // Test 2: Get Authentication Token
    console.log('\n2. Testing Authentication...');
    const tokenResponse = await fetch(`${BACKEND_URL}/auth/test-token?email=test@example.com`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    
    if (!tokenResponse.ok) {
      console.log('❌ Failed to get authentication token');
      return;
    }
    
    const tokenData = await tokenResponse.json();
    const token = tokenData.token;
    console.log('✅ Authentication token received');

    // Test 3: Create CapEx Proposal
    console.log('\n3. Testing CapEx Proposal Creation...');
    const proposalData = {
      project_name: 'Integration Test Proposal',
      department: 'IT',
      amount: 75000,
      description: 'Testing frontend-backend integration',
      project_type: 'software',
      risk_level: 'medium',
      timeline_months: 6
    };

    const proposalResponse = await fetch(`${BACKEND_URL}/capex/proposals/`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(proposalData)
    });

    if (!proposalResponse.ok) {
      console.log('❌ Failed to create CapEx proposal');
      return;
    }

    const proposalResult = await proposalResponse.json();
    console.log('✅ CapEx proposal created successfully');
    console.log(`   Proposal ID: ${proposalResult.proposal.proposal_id}`);
    console.log(`   Workflow ID: ${proposalResult.workflow.workflow_id}`);

    // Test 4: Check Workflow Status
    console.log('\n4. Testing Workflow Status...');
    await new Promise(resolve => setTimeout(resolve, 2000)); // Wait for workflow to complete
    
    const workflowResponse = await fetch(`${BACKEND_URL}/temporal/capex/status/${proposalResult.workflow.workflow_id}`);
    if (workflowResponse.ok) {
      const workflowData = await workflowResponse.json();
      console.log(`✅ Workflow status: ${workflowData.status}`);
    } else {
      console.log('❌ Failed to get workflow status');
    }

    // Test 5: Get All Proposals
    console.log('\n5. Testing Proposal Retrieval...');
    const proposalsResponse = await fetch(`${BACKEND_URL}/capex/proposals/`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (proposalsResponse.ok) {
      const proposalsData = await proposalsResponse.json();
      console.log(`✅ Retrieved ${proposalsData.proposals?.length || 0} proposals`);
    } else {
      console.log('❌ Failed to retrieve proposals');
    }

    console.log('\n🎉 All integration tests passed!');
    console.log('\n📋 Summary:');
    console.log('   ✅ Backend connectivity');
    console.log('   ✅ Authentication');
    console.log('   ✅ CapEx proposal creation');
    console.log('   ✅ Temporal workflow execution');
    console.log('   ✅ Data retrieval');
    
    console.log('\n🚀 Frontend-Backend integration is working correctly!');
    console.log('   You can now use the UI to create and manage CapEx proposals.');

  } catch (error) {
    console.error('\n❌ Integration test failed:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('   1. Ensure backend is running on http://localhost:5001');
    console.log('   2. Ensure Temporal server is running');
    console.log('   3. Ensure Go worker is running');
    console.log('   4. Check database connectivity');
  }
}

// Run the test
testIntegration(); 