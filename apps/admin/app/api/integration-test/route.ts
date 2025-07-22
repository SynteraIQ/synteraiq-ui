import { NextRequest, NextResponse } from "next/server";
import { ApiUtils } from "../../../lib/api-utils";

export async function GET(request: NextRequest) {
  try {
    const results = {
      timestamp: new Date().toISOString(),
      tests: [] as any[],
      summary: {
        total: 0,
        passed: 0,
        failed: 0,
      },
    };

    // Test 1: Backend connectivity
    const connectivityTest = await ApiUtils.testApiConnection();
    results.tests.push({
      name: "Backend Connectivity",
      success: connectivityTest.success,
      details: connectivityTest,
      endpoint: "/health",
    });

    // Test 2: Authentication
    let authTest = { success: false, error: "Not tested" };
    if (connectivityTest.success) {
      try {
        console.log("Testing authentication...");
        console.log("Email: test@example.com");
        const tokenResponse = await fetch(
          "/api/auth/test-token?email=test@example.com",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        if (tokenResponse.ok) {
          const tokenData = await tokenResponse.json();
          authTest = {
            success: true,
            token: tokenData.token ? "Token received" : "No token",
            user: tokenData.user,
          };
        } else {
          authTest = {
            success: false,
            error: `HTTP ${tokenResponse.status}`,
          };
        }
      } catch (error: any) {
        authTest = {
          success: false,
          error: error.message,
        };
      }
    }

    results.tests.push({
      name: "Authentication",
      success: authTest.success,
      details: authTest,
      endpoint: "/auth/test-token",
    });

    // Test 3: CapEx Proposals API
    let proposalsTest = { success: false, error: "Not tested" };
    if (authTest.success) {
      try {
        const tokenResponse = await fetch(
          "/api/auth/test-token?email=test@example.com",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        if (tokenResponse.ok) {
          const tokenData = await tokenResponse.json();
          const proposalsResponse = await fetch(
            `${ApiUtils.getBaseUrl()}/capex/proposals/`,
            {
              headers: {
                Authorization: `Bearer ${tokenData.token}`,
                "Content-Type": "application/json",
              },
            }
          );

          if (proposalsResponse.ok) {
            const proposalsData = await proposalsResponse.json();
            proposalsTest = {
              success: true,
              count: proposalsData.proposals?.length || 0,
              data: proposalsData,
            };
          } else {
            proposalsTest = {
              success: false,
              error: `HTTP ${proposalsResponse.status}`,
            };
          }
        }
      } catch (error: any) {
        proposalsTest = {
          success: false,
          error: error.message,
        };
      }
    }

    results.tests.push({
      name: "CapEx Proposals API",
      success: proposalsTest.success,
      details: proposalsTest,
      endpoint: "/capex/proposals/",
    });

    // Test 4: Temporal Workflow Status
    let workflowTest = { success: false, error: "Not tested" };
    if (authTest.success) {
      try {
        const tokenResponse = await fetch(
          "/api/auth/test-token?email=test@example.com",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        if (tokenResponse.ok) {
          const tokenData = await tokenResponse.json();
          const workflowResponse = await fetch(
            `${ApiUtils.getBaseUrl()}/temporal/capex/status/capex-approval-26bdfd88`,
            {
              headers: {
                Authorization: `Bearer ${tokenData.token}`,
                "Content-Type": "application/json",
              },
            }
          );

          if (workflowResponse.ok) {
            const workflowData = await workflowResponse.json();
            workflowTest = {
              success: true,
              status: workflowData.status,
              data: workflowData,
            };
          } else {
            workflowTest = {
              success: false,
              error: `HTTP ${workflowResponse.status}`,
            };
          }
        }
      } catch (error: any) {
        workflowTest = {
          success: false,
          error: error.message,
        };
      }
    }

    results.tests.push({
      name: "Temporal Workflow Status",
      success: workflowTest.success,
      details: workflowTest,
      endpoint: "/temporal/capex/status/",
    });

    // Calculate summary
    results.summary.total = results.tests.length;
    results.summary.passed = results.tests.filter((t) => t.success).length;
    results.summary.failed = results.tests.filter((t) => !t.success).length;

    return NextResponse.json({
      success: true,
      integration_test: results,
    });
  } catch (error) {
    console.error("Integration test error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Integration test failed",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
