export type ChatAgent = {
    mode: string;
    name: string;
    welcomeMessage: string;
    description: string;
    suggestedTopics: SuggestedTopic[];
    oneTapActions: OneTapAction[];
    styling?: {
        icon?: React.ReactNode;
    }
}

export type SuggestedTopic = {
    title: string;
    description?: string;
    icon?: React.ReactNode;
    onClick?: () => void;
    href?: string;
    mockResponse?: string;
};

export type OneTapAction = {
    actionTitle: string;
    actionMessage: string;
    onClick?: () => void;
    mockResponse?: string;
};

export interface Message {
    id: string;
    text: string;
    component?: React.ReactNode;
    sender: 'user' | 'bot';
    timestamp: string;
  }


export interface ChatHistory {
    messages: Message[];
    agent: ChatAgent;
}
    