import { ChatAgent, Message } from "./chat.types";
import { ChatInput } from "./ChatInput";
import { ChatMessages } from "./ChatMessages";

export const ChatContainer = ({
    agents,
    selectedAgent,
    selectedModel,
    availableModels,
    messages,
    isLoading,
    sendMessage,
    appendMockMessage,
    setIsLoading,
    setSelectedAgent,
    setSelectedModel
}: {
    agents: ChatAgent[];
    selectedAgent: ChatAgent | undefined;
    selectedModel: string;
    availableModels: string[];
    messages: Message[];
    isLoading: boolean;
    sendMessage: (message: string) => Promise<void>;
    appendMockMessage: (message: string | React.ReactNode, role?: 'user' | 'bot') => void;
    setIsLoading: (loading: boolean) => void;
    setSelectedAgent: (agent: ChatAgent | undefined) => void;
    setSelectedModel: (model: string) => void;
}) => {

    return (
        <div className="flex flex-col h-full w-full overflow-hidden">

            <div className="flex-1 overflow-y-auto">
                <ChatMessages
                    selectedAgent={selectedAgent}
                    messages={messages}
                    isLoading={isLoading}
                />
            </div>
            <ChatInput
                availableModels={availableModels}
                messages={messages}
                agents={agents}
                selectedAgent={selectedAgent}
                selectedModel={selectedModel}
                onSendMessage={sendMessage}
                isLoading={isLoading}
                appendMockMessage={appendMockMessage}
                setIsLoading={setIsLoading}
                setSelectedAgent={setSelectedAgent}
                setSelectedModel={setSelectedModel}
            />
        </div>
    );
}