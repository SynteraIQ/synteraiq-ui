import { ChatAgent, useChat } from "@synteraiq/design-system/";
import { Bot } from "lucide-react";
import dynamic from 'next/dynamic';

// Dynamically import to avoid SSR issues
const CapexConversation = dynamic(() => import("./CapexConversation"), {
    ssr: false
});

export const useCapexAssistant = () => {
    const { appendMessage, setIsLoading } = useChat();

    const handleCreateCapex = async () => {
        appendMessage("Let's create a CapEx proposal", "user");
        setIsLoading(true);
        await new Promise(resolve => setTimeout(resolve, 200));
        setIsLoading(false);
        
        // Render the CapexConversation component (it will handle its own messages)
        appendMessage(
            <CapexConversation />
        )
    }

    const handleROI = async () => {
        appendMessage("Let's calculate ROI for your CapEx", "user");
        setIsLoading(true);
        await new Promise(resolve => setTimeout(resolve, 500));
        appendMessage("I can help you calculate the ROI. Please provide the initial investment amount and expected returns.");
        setIsLoading(false);
        
        // TODO: Implement ROI calculator component
        appendMessage(
            <div className="p-4 border rounded-lg">
                <p className="text-sm text-gray-600">ROI Calculator coming soon...</p>
            </div>
        )
    }

    const CapexAgent: ChatAgent = {
        mode: 'finance-capex',
        name: "Capex Agent",
        welcomeMessage: "How can I help you with CapEx management today?",
        description: "AI-powered Capital Expenditure Assistant",
        styling: {
            icon: <Bot className="w-6 h-6" />,
        },
        suggestedTopics: [
            {
                title: "Create Capex",
                description: "Start a new capital expenditure proposal",
                icon: <Bot className="w-6 h-6" />,
                onClick: handleCreateCapex
            },
            {
                title: "ROI Calculator",
                description: "Calculate the ROI of a capex investment",
                icon: <Bot className="w-6 h-6" />,
                onClick: handleROI
            }
        ],
    }

    return {
        CapexAgent
    }
}
