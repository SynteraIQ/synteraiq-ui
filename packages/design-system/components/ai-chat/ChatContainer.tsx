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

    const hasMessages = messages.length > 0;

    return (
        <div className="flex flex-col h-full w-full overflow-hidden">
            {hasMessages ? (
                // Normal layout when there are messages
                <>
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
                </>
            ) : (
                // Centered layout for first-time experience
                <div className="flex-1 flex flex-col items-center justify-center px-4">
                    <div className="w-full max-w-xl lg:max-w-2xl">
                        <div className="text-center mb-8">
                            <h1 className="text-3xl font-normal text-gray-900 mb-2">Hello</h1>
                            <p className="text-base text-gray-600">How can I help you today?</p>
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
                </div>
            )}
        </div>
    );
}