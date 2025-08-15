import { ChatAgent, useChat } from "@synteraiq/design-system/";
import { Bot, FileText } from "lucide-react";

export const useAopAgent = () => {
    const { sendMessage, appendMessage, setIsLoading } = useChat();

    const AopAgent: ChatAgent = {
        mode: 'finance-aop',
        name: "Aop Agent",
        welcomeMessage: "How can I help you today?",
        description: "Aop Agent",
        styling: {
            icon: <FileText className="w-6 h-6" />,

        },
        suggestedTopics: [

            {
                title: "List aop",
                description: "List all aop",
                icon: <FileText className="w-6 h-6" />,

                mockResponse: "Sure, let's calculate the ROI of a capex"
            }
        ]
    }

    return {
        AopAgent
    }
}
