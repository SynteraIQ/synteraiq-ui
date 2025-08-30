// Chat Type Definitions

export interface User {
  id: string;
  name?: string;
  email?: string;
  avatar?: string;
  status?: 'online' | 'offline' | 'away' | 'busy';
  lastSeen?: string;
}

export interface ChatChannel {
  id: number;
  name: string;
  description?: string;
  isPrivate: boolean;
  createdBy: string;
  createdAt: string;
  memberCount: number;
  unreadCount?: number;
  lastMessage?: ChatMessage;
}

export interface ChatMessage {
  id: number;
  channelId?: number;
  senderId: string;
  senderName: string;
  content: string;
  messageType: 'text' | 'system' | 'ai_response';
  isEdited: boolean;
  editedAt?: string;
  createdAt: string;
  updatedAt: string;
  reactions?: MessageReaction[];
  aiModel?: string;
  confidenceScore?: number;
  processingTimeMs?: number;
}

export interface MessageReaction {
  emoji: string;
  userId: string;
  userName?: string;
}

export interface DirectMessage {
  id: number;
  senderId: string;
  receiverId: string;
  content: string;
  messageType: 'text' | 'system';
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

export interface ConversationSession {
  sessionId: string;
  userId: string;
  assistantType?: 'capex' | 'opex' | 'general';
  contextData?: {
    proposalId?: string;
    projectId?: string;
    department?: string;
    [key: string]: unknown;
  };
  createdAt: string;
  isActive: boolean;
}

export interface AIResponse {
  content: string;
  confidenceScore?: number;
  processingTimeMs?: number;
  messageMetadata?: {
    model?: string;
    temperature?: number;
    tokens?: number;
    [key: string]: unknown;
  };
  suggestedActions?: Array<{
    action: string;
    label: string;
    icon?: string;
    href?: string;
  }>;
  followUpQuestions?: string[];
}

export interface ChatState {
  channels: ChatChannel[];
  activeChannel?: ChatChannel;
  messages: Record<number, ChatMessage[]>;
  directMessages: Record<string, DirectMessage[]>;
  onlineUsers: User[];
  currentUser?: User;
  conversationSessions: ConversationSession[];
  activeSession?: ConversationSession;
  isLoading: boolean;
  error?: string;
}

export interface WebSocketMessage {
  type: 'channel_message' | 'direct_message' | 'user_status_update' | 'typing' | 'reaction';
  payload: {
    channelId?: number;
    userId?: string;
    content?: string;
    reaction?: string;
    [key: string]: unknown;
  };
}