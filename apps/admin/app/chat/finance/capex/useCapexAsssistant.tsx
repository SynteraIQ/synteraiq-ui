import { ChatAgent, useChatProvider } from "@synteraiq/design-system/";
import { Bot } from "lucide-react";
import CapexForm from "./CapexForm/CapexForm";

export const useCapexAssistant = () => {
    const { sendMessage, appendMessage, setIsLoading } = useChatProvider();

    const handleCreateCapex = async () => {
        appendMessage("Hi, let's create a capex", "user");
        setIsLoading(true);
        await new Promise(resolve => setTimeout(resolve, 1000));
        appendMessage("Sure, here is the form");
        await new Promise(resolve => setTimeout(resolve, 500));
        setIsLoading(false); 
        appendMessage(
            <CapexForm />
        )
    }

    const handleROI = () => {
        appendMessage("Sure, let's calculate the ROI");
        appendMessage(
            <div>
                <p>What is the name of the roi?</p>
            </div>
        )
    }

    const CapexAgent: ChatAgent = {
        mode: 'finance-capex',
        name: "Capex Agent",
        welcomeMessage: "How can I help you today?",
        description: "Capex Agent",
        styling: {
            icon: <Bot className="w-6 h-6" />,
           
        },
        suggestedTopics: [
            {
                title: "Create Capex",
                description: "Create a capex",
                icon: <Bot className="w-6 h-6" />,
                
                onClick: handleCreateCapex
            },
            {
                title: "ROI Calculator",
                description: "Calculate the ROI of a capex",
                icon: <Bot className="w-6 h-6" />,
                
                mockResponse: "Sure, let's calculate the ROI of a capex"
            }
        ],
        oneTapActions: [
            {
                actionTitle: "List capex",
                actionMessage: "Hi, give me a list of all capex",
                mockResponse: "Sure, let's list your capex"
            }
        ]
    }

    return {
        CapexAgent
    }
}
