import { ChatInput } from "./ChatInput";
import { ChatMessages } from "./ChatMessages";
import { ChatAgent, Message } from "./chat.types";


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
        <div className="flex flex-col flex-1 overflow-y-auto h-fit">
            <ChatMessages
                agent={agent}
                messages={messages}
                isLoading={isLoading}
                />
            <ChatInput
            onSendMessage={sendMessage}
            isLoading={isLoading}
            />
        </div>
    );
}