import { ChatInput } from "./ChatInput";
import { ChatMessages } from "./ChatMessages";
import { ChatAgent, Message } from "./chat.types";
import { ChatHeader } from "./ChatHeader";

export const ChatContainer = ({
    agent,
    messages,
    isLoading,
    sendMessage,
}: {
    agent: ChatAgent;
    messages: Message[];
    isLoading: boolean;
    sendMessage: (message: string) => Promise<void>;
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
                    />
            </div>
            <ChatInput
                onSendMessage={sendMessage}
                isLoading={isLoading}
            />
        </div>
    );
}