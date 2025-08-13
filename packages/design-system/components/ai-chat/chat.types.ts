export type ChatAgent = {
    mode: string;
    name: string;
    welcomeMessage: string;
    description: string;
    icon?: React.ReactNode;
    suggestedTopics: SuggestedTopic[];
    oneTapActions: OneTapAction[];
}

export type SuggestedTopic = {
    title: string;
    description?: string;
    icon?: React.ReactNode;
    onClick: () => void;
    href?: string;
};

export type OneTapAction = {
    title: string;
    onClick: () => void;
};

export interface Message {
    id: string;
    text: string;
    sender: 'user' | 'bot';
    timestamp: string;
  }