export type ChatAgent = {
    mode: string;
    name: string;
    welcomeMessage: string;
    description: string;
    suggestedTopics: SuggestedTopic[];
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
    

export interface ChatResponse {
    success: boolean;
    response: {
      id: string;
      text: string;
      sender: 'bot';
      timestamp: string;
      session_id: string;
    };
    session_id: string;
  }