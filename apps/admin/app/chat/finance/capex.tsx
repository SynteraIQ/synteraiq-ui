import { ChatAgent } from "@synteraiq/design-system/";
import { Bot } from "lucide-react";

export const CapexAgent: ChatAgent = {
    mode: 'finance-capex',
    name: "Capex Agent",
    welcomeMessage: "How can I help you today?",
    description: "Capex Agent",
    styling: {
        icon: <Bot className="w-6 h-6" />,
       
    },
    suggestedTopics: [
        {
            title: "General",
            description: "General questions",
            icon: <Bot className="w-6 h-6" />,
            onClick: () => {},
            href: ""
        }
    ],
    oneTapActions: [
        {
            title: "Say Hi",
            onClick: () => {},
        }
    ]
}