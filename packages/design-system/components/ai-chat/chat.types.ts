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
      timestamp: string;
      agent?: string;
      metadata?: Record<string, any>;
      data?: {
        type: string;
        payload: any;
      };
    };
    session_id?: string;
  }