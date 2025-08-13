"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@synteraiq/design-system/shadcn/button";
import { Input } from "@synteraiq/design-system/shadcn/input";
import { Card } from "@synteraiq/design-system/shadcn/card";
import { toast } from "sonner";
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
    description: "Step-by-step wizard with AI suggestions - Start creating",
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
  { id: "create", label: "Create new proposal", action: "guided" },
  { id: "review", label: "Review pending approvals", action: "approvals" },
  { id: "budget", label: "Check budget availability", action: "budget" },
  { id: "roi", label: "Generate ROI report", action: "roi" }
];

export default function ProposalAgentPage() {
  const router = useRouter();
  const [selectedMode, setSelectedMode] = useState<string>("templates");
  const [chatInput, setChatInput] = useState("");

  const handleModeSelect = (modeId: string) => {
    setSelectedMode(modeId);
    
    // Only navigate to create proposal for Guided Creation
    if (modeId === "guided") {
      router.push("/proposals/create");
    } else {
      // Handle other modes differently
      switch (modeId) {
        case "quick":
          toast.info("Quick Start mode - Coming soon!");
          break;
        case "upload":
          toast.info("Upload & Generate mode - Coming soon!");
          break;
        case "roi":
          toast.info("ROI Calculator - Coming soon!");
          break;
        case "templates":
          toast.info("Templates Library - Coming soon!");
          break;
        case "my-proposals":
          toast.info("My Proposals - Coming soon!");
          // Could navigate to a proposals list page
          // router.push("/proposals");
          break;
        case "compliance":
          toast.info("Compliance Check - Coming soon!");
          break;
        case "chat":
          router.push("/agents/chat");
          break;
        default:
          toast.info(`${modeId} mode selected`);
      }
    }
  };

  const handleBack = () => {
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header with Back Button */}
        <div className="mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className="mb-4 -ml-2 hover:bg-gray-100"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Overview
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Proposal Agent
            </h1>
            <p className="text-gray-600 mt-2">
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
            {quickActions.map((action) => (
              <Button
                key={action.id}
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={() => {
                  if (action.action === "guided") {
                    handleModeSelect("guided");
                  } else if (action.action === "approvals") {
                    router.push("/approvals");
                  } else {
                    toast.info(`${action.label} - Coming soon!`);
                  }
                }}
              >
                {action.label}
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