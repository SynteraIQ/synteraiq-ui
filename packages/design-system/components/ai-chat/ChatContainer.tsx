import { ChatAgent, Message } from "./chat.types";
import { ChatHeader } from "./ChatHeader";
import { ChatInput } from "./ChatInput";
import { ChatMessages } from "./ChatMessages";

export const ChatContainer = ({
    agent,
    messages,
    isLoading,
    sendMessage,
    appendMockMessage,
    setIsLoading
}: {
    agent: ChatAgent;
    messages: Message[];
    isLoading: boolean;
    sendMessage: (message: string) => Promise<void>;
    appendMockMessage: (message: string | React.ReactNode, role?: 'user' | 'bot') => void;
    setIsLoading: (loading: boolean) => void;
    
}) => {
      
    return (
        <div className="flex flex-col h-full w-full overflow-hidden">
            <ChatHeader
                agent={agent}
                onSettingsClick={() => {}}
                />
            <div className="flex-1 overflow-y-auto">
                <ChatMessages
                    agent={agent}
                    messages={messages}
                    isLoading={isLoading}
                    appendMockMessage={appendMockMessage}
                    setIsLoading={setIsLoading}
                    />
            </div>
            <ChatInput
                onSendMessage={sendMessage}
                isLoading={isLoading}
                oneTapActions={agent.oneTapActions}
                appendMockMessage={appendMockMessage}
                setIsLoading={setIsLoading}
            />
        </div>
    );
}