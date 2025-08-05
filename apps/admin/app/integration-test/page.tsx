'use client';

import { useState, useEffect } from 'react';
import { Button } from "@synteraiq/design-system";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@synteraiq/design-system";
import { Badge } from "@synteraiq/design-system";
import { 
  CheckCircle, 
  XCircle, 
  RefreshCw, 
  Server, 
  Database, 
  Workflow,
  Activity
} from 'lucide-react';

interface TestResult {
  name: string;
  success: boolean;
  details: any;
  endpoint: string;
}

interface IntegrationTest {
  timestamp: string;
  tests: TestResult[];
  summary: {
    total: number;
    passed: number;
    failed: number;
  };
}

export default function IntegrationTestPage() {
  const [testResults, setTestResults] = useState<IntegrationTest | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const runIntegrationTest = async () => {
    try {
      setIsLoading(true);
      setError('');

      const response = await fetch('/api/integration-test');
      const data = await response.json();

      if (data.success) {
        setTestResults(data.integration_test);
      } else {
        setError(data.error || 'Integration test failed');
      }
    } catch (error: any) {
      setError(error.message || 'Failed to run integration test');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    runIntegrationTest();
  }, []);

  const getStatusIcon = (success: boolean) => {
    return success ? (
      <CheckCircle className="w-5 h-5 text-green-600" />
    ) : (
      <XCircle className="w-5 h-5 text-red-600" />
    );
  };

  const getStatusBadge = (success: boolean) => {
    return success ? (
      <Badge className="bg-green-100 text-green-800">PASSED</Badge>
    ) : (
      <Badge className="bg-red-100 text-red-800">FAILED</Badge>
    );
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Integration Test</h1>
          <p className="text-gray-600 mt-2">Verify frontend-backend connectivity and API endpoints</p>
        </div>
        <Button onClick={runIntegrationTest} disabled={isLoading}>
          <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          {isLoading ? 'Running Tests...' : 'Run Tests'}
        </Button>
      </div>

      {/* Error Display */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <XCircle className="w-5 h-5 text-red-600" />
              <span className="text-red-800 font-medium">Error: {error}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Test Results */}
      {testResults && (
        <>
          {/* Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center">
                  <Activity className="w-8 h-8 text-blue-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Total Tests</p>
                    <p className="text-2xl font-bold text-gray-900">{testResults.summary.total}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Passed</p>
                    <p className="text-2xl font-bold text-gray-900">{testResults.summary.passed}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center">
                  <XCircle className="w-8 h-8 text-red-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Failed</p>
                    <p className="text-2xl font-bold text-gray-900">{testResults.summary.failed}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center">
                  <Server className="w-8 h-8 text-purple-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Success Rate</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {testResults.summary.total > 0 
                        ? Math.round((testResults.summary.passed / testResults.summary.total) * 100)
                        : 0}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Test Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="w-5 h-5 mr-2" />
                Test Results
              </CardTitle>
              <CardDescription>
                Detailed results from {testResults.timestamp}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {testResults.tests.map((test, index) => (
                  <div
                    key={index}
                    className={`p-4 border rounded-lg ${
                      test.success ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {getStatusIcon(test.success)}
                        <div>
                          <h3 className="font-medium text-gray-900">{test.name}</h3>
                          <p className="text-sm text-gray-600">Endpoint: {test.endpoint}</p>
                        </div>
                      </div>
                      {getStatusBadge(test.success)}
                    </div>
                    
                    {!test.success && test.details.error && (
                      <div className="mt-3 p-3 bg-red-100 rounded">
                        <p className="text-sm text-red-800">
                          <strong>Error:</strong> {test.details.error}
                        </p>
                      </div>
                    )}
                    
                    {test.success && test.details && (
                      <div className="mt-3 p-3 bg-green-100 rounded">
                        <pre className="text-xs text-green-800 overflow-x-auto">
                          {JSON.stringify(test.details, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Loading State */}
      {isLoading && !testResults && (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <RefreshCw className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-600">Running integration tests...</p>
          </div>
        </div>
      )}
    </div>
  );
} 