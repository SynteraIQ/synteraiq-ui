"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@synteraiq/design-system/shadcn/button";
import { Input } from "@synteraiq/design-system/shadcn/input";
import { Card } from "@synteraiq/design-system/shadcn/card";
import {
  ArrowLeft,
  FileText,
  Zap,
  Upload,
  Calculator,
  Library,
  FolderOpen,
  ShieldCheck,
  MessageSquare,
  Paperclip,
  Send
} from "lucide-react";

interface ModeCard {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  highlighted?: boolean;
}

const modeCards: ModeCard[] = [
  {
    id: "guided",
    title: "Guided Creation",
    description: "Step-by-step wizard with AI suggestions",
    icon: FileText
  },
  {
    id: "quick",
    title: "Quick Start",
    description: "Fast-track with minimal inputs",
    icon: Zap
  },
  {
    id: "upload",
    title: "Upload & Generate",
    description: "Auto-generate from documents",
    icon: Upload
  },
  {
    id: "roi",
    title: "ROI Calculator",
    description: "Financial analysis tools",
    icon: Calculator
  },
  {
    id: "templates",
    title: "Templates Library",
    description: "Pre-built industry templates",
    icon: Library,
    highlighted: true
  },
  {
    id: "my-proposals",
    title: "My Proposals",
    description: "View/edit existing proposals",
    icon: FolderOpen
  },
  {
    id: "compliance",
    title: "Compliance Check",
    description: "Policy validation",
    icon: ShieldCheck
  },
  {
    id: "chat",
    title: "Chat Assistant",
    description: "Conversational interface",
    icon: MessageSquare
  }
];

const quickActions = [
  "Create new proposal",
  "Review pending approvals",
  "Check budget availability",
  "Generate ROI report"
];

export default function ProposalAgentPage() {
  const router = useRouter();
  const [selectedMode, setSelectedMode] = useState<string>("templates");
  const [chatInput, setChatInput] = useState("");

  const handleModeSelect = (modeId: string) => {
    setSelectedMode(modeId);
    // Navigate to proposal creation form
    router.push("/proposals/create");
  };

  const handleBack = () => {
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header with Back Button */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className="rounded-full"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Proposal Agent
            </h1>
            <p className="text-gray-600 mt-1">
              Choose how you'd like to create your proposal
            </p>
          </div>
        </div>

        {/* Mode Selection Cards - Mobile: 1, Tablet: 2, Desktop: 4 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {modeCards.map((mode) => {
            const Icon = mode.icon;
            return (
              <Card
                key={mode.id}
                className={`p-6 cursor-pointer transition-all duration-200 hover:shadow-lg ${
                  selectedMode === mode.id
                    ? "ring-2 ring-blue-500 bg-blue-50"
                    : mode.highlighted
                    ? "ring-2 ring-blue-300 bg-blue-50"
                    : "hover:ring-2 hover:ring-gray-300"
                }`}
                onClick={() => handleModeSelect(mode.id)}
              >
                <div className="flex flex-col items-center text-center">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-3 ${
                    selectedMode === mode.id || mode.highlighted
                      ? "bg-blue-500 text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    {mode.title}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {mode.description}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">
            QUICK ACTIONS
          </h3>
          <div className="flex flex-wrap gap-2">
            {quickActions.map((action, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={() => handleModeSelect("quick")}
              >
                {action}
              </Button>
            ))}
          </div>
        </div>

        {/* Chat Interface */}
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              className="rounded-full"
            >
              <Paperclip className="h-4 w-4" />
            </Button>
            <Input
              placeholder="Ask me anything about creating proposals..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              className="flex-1"
            />
            <Button
              size="sm"
              className="rounded-full"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}