import { ChatAgent, useChatProvider } from "@synteraiq/design-system/";
import { Bot, FileText } from "lucide-react";

export const useAopAgent = () => {
    const { sendMessage, appendMessage, setIsLoading } = useChatProvider();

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
        ],
        oneTapActions: [
            {
                actionTitle: "List more aop",
                actionMessage: "Hi, give me a list of all capex",
                mockResponse: "Sure, let's list your capex"
            }
        ]
    }

    return {
        AopAgent
    }
}
