/**
 * Connector Development Methods Comparison Page
 * Shows 5 different approaches to building MCP servers
 */

'use client';

import React, { useState } from 'react';
import { Button, Card } from '@synteraiq/design-system';
import { Code, Clock, Zap, Brain, Wrench, Package } from 'lucide-react';

const methods = [
  {
    id: 'yaml',
    name: 'YAML Template',
    icon: '📝',
    time: '10-15 min',
    effort: 'Low',
    connector: 'Jira',
    color: 'blue',
    description: 'Write simple YAML, generate complete Python server',
    pros: [
      'Fastest for standard REST APIs',
      'Consistent code quality',
      'Easy to maintain',
      'No Python knowledge needed'
    ],
    cons: [
      'Limited to REST APIs',
      'May need tweaks for complex logic'
    ],
    code: `# jira_server.yaml
name: jira
display_name: Jira
base_url: https://{subdomain}.atlassian.net

tools:
  - name: create_issue
    description: Create a Jira issue
    http_method: POST
    endpoint: /rest/api/3/issue
    parameters:
      - name: project_key
        type: string
        required: true
      - name: summary
        type: string
        required: true`,
    command: `./scripts/add_mcp_server.sh jira`,
    output: '~200 lines of production-ready Python code'
  },
  {
    id: 'openapi',
    name: 'OpenAPI Generator',
    icon: '🤖',
    time: '1-2 min',
    effort: 'Very Low',
    connector: 'GitHub',
    color: 'green',
    description: 'Auto-generate from OpenAPI/Swagger spec',
    pros: [
      'Instant generation',
      'Covers entire API',
      'Always up-to-date',
      '100+ tools in seconds'
    ],
    cons: [
      'Only works with OpenAPI specs',
      'May need to filter tools'
    ],
    code: `# Download OpenAPI spec
curl https://raw.githubusercontent.com/.../api.github.com.json > /tmp/github.json

# Auto-generate server
python -m core_platform.mcp.generator from-openapi /tmp/github.json`,
    command: `python -m core_platform.mcp.generator from-openapi github.json`,
    output: '~500 lines with 100+ tools'
  },
  {
    id: 'sdk',
    name: 'Official SDK',
    icon: '🏗️',
    time: '30-60 min',
    effort: 'Medium',
    connector: 'Notion',
    color: 'purple',
    description: 'Use official MCP Python SDK for clean code',
    pros: [
      'Best practices built-in',
      'Protocol compliant',
      'Type-safe',
      'Great for complex logic'
    ],
    cons: [
      'More time required',
      'Need to write code manually'
    ],
    code: `from mcp.server import Server
from mcp.types import Tool

app = Server("notion-server")

@app.list_tools()
async def list_tools():
    return [
        Tool(
            name="create_page",
            description="Create a Notion page",
            inputSchema={...}
        )
    ]

@app.call_tool()
async def call_tool(name: str, arguments: dict):
    if name == "create_page":
        # Your logic here
        return result`,
    command: `# Manual implementation`,
    output: '~300 lines of clean, type-safe code'
  },
  {
    id: 'ai',
    name: 'AI Generation',
    icon: '🧠',
    time: '5-10 min',
    effort: 'Very Low',
    connector: 'Zendesk',
    color: 'pink',
    description: 'Let Claude/ChatGPT write the code for you',
    pros: [
      'Very fast',
      'Good code quality',
      'Handles complex requirements',
      'Includes documentation'
    ],
    cons: [
      'May need review',
      'Might have small bugs',
      'Depends on prompt quality'
    ],
    code: `Prompt to Claude:

"Create an MCP server for Zendesk Support.

Tools needed:
1. create_ticket - Create support ticket
2. list_tickets - List all tickets
3. update_ticket - Update ticket status
4. add_comment - Add comment

Use BaseMCPServer from core_platform.mcp.base
API: https://developer.zendesk.com/api-reference/
Auth: Bearer token"

→ Complete code generated in 30 seconds!`,
    command: `# Copy AI-generated code`,
    output: '~250 lines of working code in 30 seconds'
  },
  {
    id: 'generic',
    name: 'Generic Wrapper',
    icon: '🔧',
    time: '5 min config',
    effort: 'Very Low',
    connector: 'Any REST API',
    color: 'orange',
    description: 'One server for ALL REST APIs via configuration',
    pros: [
      'ONE implementation for everything',
      'No code changes',
      'Maximum flexibility',
      'User-configurable'
    ],
    cons: [
      'Less type-safe',
      'Complex requests harder',
      'Runtime validation only'
    ],
    code: `# Configure for Stripe
{
  "server_type": "generic_rest",
  "name": "Stripe",
  "base_url": "https://api.stripe.com/v1",
  "auth": {"type": "bearer", "token": "..."},
  "tools": [
    {
      "name": "create_customer",
      "method": "POST",
      "endpoint": "/customers",
      "parameters": ["email", "name"]
    }
  ]
}

# Same server works for Airtable, Twilio, SendGrid, etc!`,
    command: `# Just configuration - no code!`,
    output: 'One server handles unlimited APIs'
  }
];

export default function ConnectorComparisonPage() {
  const [selectedMethod, setSelectedMethod] = useState(methods[0]);

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Connector Development Methods</h1>
        <p className="text-gray-600">
          Compare 5 different approaches to building MCP servers - from 1 minute to 1 hour
        </p>
      </div>

      {/* Quick Comparison Table */}
      <Card className="p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4">Quick Comparison</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4">Method</th>
                <th className="text-left py-3 px-4">Time</th>
                <th className="text-left py-3 px-4">Effort</th>
                <th className="text-left py-3 px-4">Best For</th>
                <th className="text-left py-3 px-4">Code Quality</th>
              </tr>
            </thead>
            <tbody>
              {methods.map((method) => (
                <tr key={method.id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{method.icon}</span>
                      <span className="font-medium">{method.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1 text-sm">
                      <Clock className="w-4 h-4" />
                      {method.time}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                      method.effort === 'Very Low' ? 'bg-green-100 text-green-700' :
                      method.effort === 'Low' ? 'bg-blue-100 text-blue-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {method.effort}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">{method.connector}</td>
                  <td className="py-3 px-4">
                    <div className="flex gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <span
                          key={i}
                          className={`text-xs ${
                            i < (method.effort === 'Very Low' ? 3 : method.effort === 'Low' ? 4 : 5)
                              ? 'text-yellow-400'
                              : 'text-gray-300'
                          }`}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Method Selector */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-4">Explore Each Method</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {methods.map((method) => (
            <button
              key={method.id}
              onClick={() => setSelectedMethod(method)}
              className={`p-4 rounded-lg border-2 transition-all ${
                selectedMethod.id === method.id
                  ? `border-${method.color}-500 bg-${method.color}-50`
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="text-3xl mb-2">{method.icon}</div>
              <div className="font-medium text-sm">{method.name}</div>
              <div className="text-xs text-gray-600 mt-1">{method.time}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Selected Method Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Details */}
        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex items-start gap-4 mb-4">
              <div className="text-5xl">{selectedMethod.icon}</div>
              <div>
                <h3 className="text-2xl font-bold mb-2">{selectedMethod.name}</h3>
                <p className="text-gray-600">{selectedMethod.description}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <div className="text-sm text-gray-600 mb-1">Time Required</div>
                <div className="font-semibold text-lg">{selectedMethod.time}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Example</div>
                <div className="font-semibold text-lg">{selectedMethod.connector}</div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-green-700 mb-2">✅ Pros</h4>
                <ul className="space-y-1">
                  {selectedMethod.pros.map((pro, i) => (
                    <li key={i} className="text-sm text-gray-700">• {pro}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-orange-700 mb-2">⚠️ Cons</h4>
                <ul className="space-y-1">
                  {selectedMethod.cons.map((con, i) => (
                    <li key={i} className="text-sm text-gray-700">• {con}</li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h4 className="font-semibold mb-3">Output</h4>
            <div className="bg-gray-50 p-4 rounded border text-sm">
              {selectedMethod.output}
            </div>
          </Card>
        </div>

        {/* Right Column: Code */}
        <div className="space-y-6">
          <Card className="p-6">
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <Code className="w-5 h-5" />
              Code Example
            </h4>
            <pre className="bg-gray-900 text-gray-100 p-4 rounded overflow-x-auto text-sm">
              <code>{selectedMethod.code}</code>
            </pre>
          </Card>

          <Card className="p-6">
            <h4 className="font-semibold mb-3">Command to Run</h4>
            <pre className="bg-gray-100 p-3 rounded border text-sm">
              <code>{selectedMethod.command}</code>
            </pre>
          </Card>
        </div>
      </div>

      {/* Bottom CTA */}
      <Card className="p-8 mt-8 text-center">
        <h3 className="text-2xl font-bold mb-4">Ready to Build?</h3>
        <p className="text-gray-600 mb-6">
          All 5 methods are available in your codebase. Pick the best approach for each integration.
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Button size="lg" asChild>
            <a href="/connectors/marketplace">Browse Connectors</a>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <a href="https://github.com/modelcontextprotocol/python-sdk" target="_blank" rel="noopener">
              View Documentation
            </a>
          </Button>
        </div>
      </Card>
    </div>
  );
}

