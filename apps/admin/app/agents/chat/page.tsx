"use client";

import React, { useState, useRef, useEffect } from "react";
import { Button } from "@synteraiq/design-system/shadcn/button";
import { Input } from "@synteraiq/design-system/shadcn/input";
import { ScrollArea } from "@synteraiq/design-system/shadcn/scroll-area";
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@synteraiq/design-system/shadcn/popover";
import { 
  Send, 
  Paperclip, 
  Bot,
  User,
  Plus,
  Search,
  Settings,
  Sparkles,
  Copy,
  RotateCcw,
  Check,
  FileSignature,
  BarChart3,
  CheckCheck,
  Shield,
  Handshake,
  Calculator,
  Brain,
  ChevronDown,
  Menu,
  X
} from "lucide-react";
import { toast } from "sonner";

interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: Date;
  isTyping?: boolean;
  status?: "sending" | "sent" | "error";
}

interface Chat {
  id: string;
  title: string;
  messages: Message[];
  timestamp: Date;
  preview?: string;
}

interface Mode {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  color: string;
  badge?: string;
  isQuickAccess?: boolean;
}

const modes: Mode[] = [
  {
    id: "general",
    name: "General",
    description: "Balanced for most tasks",
    icon: Sparkles,
    color: "gray",
    isQuickAccess: true
  },
  {
    id: "proposal",
    name: "Proposal",
    description: "Create & review proposals",
    icon: FileSignature,
    color: "blue",
    isQuickAccess: true
  },
  {
    id: "analytics",
    name: "Analytics",
    description: "Data analysis & insights",
    icon: BarChart3,
    color: "green",
    isQuickAccess: true
  },
  {
    id: "approval",
    name: "Approval",
    description: "Manage approval workflows",
    icon: CheckCheck,
    color: "emerald"
  },
  {
    id: "compliance",
    name: "Compliance",
    description: "Ensure regulatory compliance",
    icon: Shield,
    color: "purple"
  },
  {
    id: "vendor",
    name: "Vendor",
    description: "Vendor management & analysis",
    icon: Handshake,
    color: "cyan"
  },
  {
    id: "budget",
    name: "Budget",
    description: "Budget tracking & forecasting",
    icon: Calculator,
    color: "red"
  },
  {
    id: "research",
    name: "Research",
    description: "Deep search with sources",
    icon: Search,
    color: "indigo",
    badge: "Pro"
  },
  {
    id: "expert",
    name: "Expert",
    description: "Complex reasoning & strategy",
    icon: Brain,
    color: "orange",
    badge: "Advanced"
  }
];

export default function ChatPage() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [currentChat, setCurrentChat] = useState<Chat | null>(null);
  const [currentMode, setCurrentMode] = useState<Mode>(modes[0]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [hoveredMessage, setHoveredMessage] = useState<string | null>(null);
  const [copiedMessage, setCopiedMessage] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [currentChat?.messages]);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatDate = (date: Date) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
      });
    }
  };

  const createNewChat = () => {
    const newChat: Chat = {
      id: Date.now().toString(),
      title: "New Conversation",
      messages: [],
      timestamp: new Date(),
      preview: "Start a new conversation..."
    };

    setChats(prev => [newChat, ...prev]);
    setCurrentChat(newChat);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const simulateTyping = async (response: string) => {
    if (!currentChat) return;
    
    const typingMessage: Message = {
      id: Date.now().toString(),
      role: "assistant",
      content: "",
      timestamp: new Date(),
      isTyping: true
    };
    
    setCurrentChat(prev => prev ? {
      ...prev,
      messages: [...prev.messages, typingMessage]
    } : null);
    setIsTyping(true);

    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));

    setCurrentChat(prev => prev ? {
      ...prev,
      messages: prev.messages.map(msg => 
        msg.id === typingMessage.id 
          ? { ...msg, content: response, isTyping: false }
          : msg
      )
    } : null);
    setIsTyping(false);
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    if (!currentChat) {
      createNewChat();
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
      status: "sending"
    };

    setCurrentChat(prev => {
      if (!prev) return null;
      const updatedChat = {
        ...prev,
        messages: [...prev.messages, userMessage],
        title: prev.messages.length === 0 ? input.slice(0, 50) + (input.length > 50 ? "..." : "") : prev.title,
        preview: input.slice(0, 100)
      };
      
      setChats(chatsList => chatsList.map(chat => 
        chat.id === prev.id ? updatedChat : chat
      ));
      
      return updatedChat;
    });

    setInput("");
    setIsLoading(true);

    setTimeout(() => {
      setCurrentChat(prev => prev ? {
        ...prev,
        messages: prev.messages.map(msg => 
          msg.id === userMessage.id 
            ? { ...msg, status: "sent" }
            : msg
        )
      } : null);
    }, 300);

    const aiResponses = [
      "I understand your request. Let me help you with that.\n\nBased on the information provided, here's what I recommend:\n\n1. **First step**: Gather all necessary requirements\n2. **Second step**: Create a detailed plan\n3. **Third step**: Execute with proper monitoring\n\nWould you like me to elaborate on any of these points?",
      "That's an interesting question! Here's my analysis:\n\nThe approach you're considering has several advantages:\n• Improved efficiency\n• Better resource utilization\n• Enhanced scalability\n\nHowever, we should also consider potential challenges. Shall I provide more details?",
      "I've analyzed your request and prepared a comprehensive solution.\n\n**Key Findings:**\n- Current status is optimal for immediate action\n- Resources are available and allocated\n- Timeline aligns with project goals\n\n**Recommended Actions:**\n1. Proceed with implementation\n2. Set up monitoring systems\n3. Schedule regular reviews\n\nLet me know if you need any clarification!"
    ];
    
    const response = aiResponses[Math.floor(Math.random() * aiResponses.length)];
    await simulateTyping(response);
    setIsLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      toast.success(`File "${file.name}" selected`);
    }
  };

  const copyMessage = (content: string, messageId: string) => {
    navigator.clipboard.writeText(content);
    setCopiedMessage(messageId);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopiedMessage(null), 2000);
  };

  const regenerateLastMessage = async () => {
    if (!currentChat || currentChat.messages.length < 2) return;
    
    setCurrentChat(prev => prev ? {
      ...prev,
      messages: prev.messages.slice(0, -1)
    } : null);
    
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const alternativeResponse = "Let me provide a different perspective:\n\nAfter reconsidering your request, I believe the most effective approach would be to focus on core objectives first. This creates a solid foundation for subsequent improvements.\n\n**Benefits of this approach:**\n• Clearer project scope\n• Reduced complexity\n• Faster initial results\n\nWould you like me to detail the implementation steps?";
    
    await simulateTyping(alternativeResponse);
    setIsLoading(false);
  };

  const renderMessageGroup = (messages: Message[], date: Date) => {
    return (
      <div key={date.toDateString()} className="mb-6">
        <div className="flex items-center justify-center mb-4">
          <div className="bg-gray-100 text-gray-600 text-xs font-medium px-3 py-1 rounded-full">
            {formatDate(date)}
          </div>
        </div>
        {messages.map((message, index) => {
          const showAvatar = index === 0 || messages[index - 1].role !== message.role;
          const isLastInGroup = index === messages.length - 1 || messages[index + 1].role !== message.role;
          
          return (
            <div
              key={message.id}
              className={`group relative ${message.role === "user" ? "flex justify-end" : ""} ${!isLastInGroup ? "mb-1" : "mb-4"}`}
              onMouseEnter={() => setHoveredMessage(message.id)}
              onMouseLeave={() => setHoveredMessage(null)}
            >
              {message.role === "assistant" ? (
                <div className="flex gap-3 max-w-[85%]">
                  {showAvatar ? (
                    <div className="h-8 w-8 border-2 border-white shadow-sm rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white flex items-center justify-center">
                      <Bot className="h-4 w-4" />
                    </div>
                  ) : (
                    <div className="w-8" />
                  )}
                  <div className="flex-1">
                    <div className={`bg-white border border-gray-200 px-4 py-3 ${showAvatar ? 'rounded-2xl' : 'rounded-2xl'} shadow-sm`}>
                      {message.isTyping ? (
                        <div className="flex items-center gap-2">
                          <div className="flex gap-1">
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                          </div>
                        </div>
                      ) : (
                        <div className="text-gray-800 leading-relaxed whitespace-pre-wrap">
                          {message.content}
                        </div>
                      )}
                    </div>
                    {!message.isTyping && isLastInGroup && (
                      <div className={`flex items-center gap-2 mt-1 ${hoveredMessage === message.id ? 'opacity-100' : 'opacity-0'} transition-opacity`}>
                        <button
                          onClick={() => copyMessage(message.content, message.id)}
                          className="text-gray-400 hover:text-gray-600 p-1"
                        >
                          {copiedMessage === message.id ? (
                            <Check className="h-3.5 w-3.5 text-green-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          onClick={regenerateLastMessage}
                          className="text-gray-400 hover:text-gray-600 p-1"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                        <span className="text-xs text-gray-400 ml-1">
                          {formatTime(message.timestamp)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex gap-3 max-w-[85%]">
                  <div className="flex-1">
                    <div className={`bg-gray-900 text-white px-4 py-3 ${showAvatar ? 'rounded-2xl' : 'rounded-2xl'} shadow-sm`}>
                      {message.content}
                    </div>
                    {isLastInGroup && (
                      <div className="flex items-center justify-end gap-2 mt-1">
                        <span className="text-xs text-gray-400">
                          {formatTime(message.timestamp)}
                        </span>
                        {message.status === "sending" && (
                          <span className="text-xs text-gray-400">Sending...</span>
                        )}
                        {message.status === "sent" && (
                          <Check className="h-3 w-3 text-gray-400" />
                        )}
                      </div>
                    )}
                  </div>
                  {showAvatar && (
                    <div className="h-8 w-8 border-2 border-white shadow-sm rounded-full bg-gray-100 flex items-center justify-center">
                      <User className="h-4 w-4 text-gray-600" />
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const groupMessagesByDate = (messages: Message[]) => {
    const groups: { [key: string]: Message[] } = {};
    
    messages.forEach(message => {
      const dateKey = message.timestamp.toDateString();
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(message);
    });
    
    return Object.entries(groups).map(([dateKey, msgs]) => ({
      date: new Date(dateKey),
      messages: msgs
    }));
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      {/* Top Header with Mode Selection */}
      <div className="bg-white border-b px-4 py-2 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Left: Title */}
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden h-8 w-8"
            >
              <Menu className="h-4 w-4" />
            </Button>
            <h1 className="text-base font-semibold">AI Assistant</h1>
          </div>
          
          {/* Center: Mode Selection */}
          <div className="flex items-center gap-2">
            {/* Mobile: Single dropdown for all modes */}
            <div className="md:hidden">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 h-8"
                  >
                    <currentMode.icon className="h-3.5 w-3.5" />
                    <span className="text-sm">{currentMode.name}</span>
                    <ChevronDown className="h-3 w-3" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-64 p-0" align="center">
                  <ScrollArea className="h-[300px]">
                    <div className="p-2">
                      {modes.map((mode) => {
                        const Icon = mode.icon;
                        const isSelected = currentMode.id === mode.id;
                        return (
                          <button
                            key={mode.id}
                            onClick={() => setCurrentMode(mode)}
                            className={`w-full p-2 rounded-lg hover:bg-gray-50 mb-1 text-left transition-colors ${
                              isSelected ? 'bg-gray-50' : ''
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <Icon className="h-3.5 w-3.5" />
                              <span className="text-sm">{mode.name}</span>
                              {mode.badge && (
                                <span className="text-xs px-1.5 py-0.5 bg-gray-100 rounded">
                                  {mode.badge}
                                </span>
                              )}
                              {isSelected && (
                                <Check className="h-3 w-3 text-green-600 ml-auto" />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </ScrollArea>
                </PopoverContent>
              </Popover>
            </div>
            
            {/* Desktop: Quick modes as buttons */}
            <div className="hidden md:flex items-center gap-2">
              {modes.filter(m => m.isQuickAccess).map((mode) => {
                const Icon = mode.icon;
                const isSelected = currentMode.id === mode.id;
                return (
                  <Button
                    key={mode.id}
                    variant={isSelected ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentMode(mode)}
                    className={`gap-1.5 h-8 ${isSelected ? '' : 'hover:bg-gray-50'}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="hidden lg:inline text-sm">{mode.name}</span>
                  </Button>
                );
              })}
              
              {/* More Modes Dropdown */}
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 h-8"
                  >
                    <ChevronDown className="h-3.5 w-3.5" />
                    <span className="text-sm">More</span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-64 p-0" align="end">
                  <ScrollArea className="h-[300px]">
                    <div className="p-2">
                      {modes.filter(m => !m.isQuickAccess).map((mode) => {
                        const Icon = mode.icon;
                        const isSelected = currentMode.id === mode.id;
                        return (
                          <button
                            key={mode.id}
                            onClick={() => setCurrentMode(mode)}
                            className={`w-full p-2 rounded-lg hover:bg-gray-50 mb-1 text-left transition-colors ${
                              isSelected ? 'bg-gray-50' : ''
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <Icon className="h-3.5 w-3.5" />
                              <span className="text-sm">{mode.name}</span>
                              {mode.badge && (
                                <span className="text-xs px-1.5 py-0.5 bg-gray-100 rounded">
                                  {mode.badge}
                                </span>
                              )}
                              {isSelected && (
                                <Check className="h-3 w-3 text-green-600 ml-auto" />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </ScrollArea>
                </PopoverContent>
              </Popover>
            </div>
          </div>
          
          {/* Right: Current Mode Badge */}
          <div className="flex items-center">
            <div className="hidden sm:flex items-center gap-2 px-2 py-1 bg-gray-100 rounded text-xs">
              <currentMode.icon className="h-3.5 w-3.5 text-gray-600" />
              <span className="font-medium text-gray-700">{currentMode.name}</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="flex-1 flex relative min-h-0">
        {/* Mobile Overlay */}
        {sidebarOpen && (
          <div 
            className="lg:hidden absolute inset-0 bg-black/50 z-30"
            onClick={() => setSidebarOpen(false)}
          />
        )}
        
        {/* Sidebar - Reduced width */}
        <div className={`${sidebarOpen ? 'w-full sm:w-64' : 'w-0'} absolute lg:relative lg:w-64 h-full bg-white border-r flex flex-col transition-all duration-300 z-40 ${!sidebarOpen && 'overflow-hidden'}`}>
        {/* Sidebar Header */}
        <div className="p-3 border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Chats</h2>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 lg:hidden"
                onClick={() => setSidebarOpen(false)}
              >
                <X className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 hidden lg:block"
              >
                <Search className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={createNewChat}
                className="h-7 w-7"
              >
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Chat List */}
        <ScrollArea className="flex-1">
          <div className="p-2">
            {chats.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <Sparkles className="h-8 w-8 text-gray-400" />
                </div>
                <p className="text-sm text-gray-600 mb-1">No conversations yet</p>
                <p className="text-xs text-gray-400">Start a new chat to begin</p>
                <Button
                  onClick={createNewChat}
                  size="sm"
                  className="mt-4"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  New Chat
                </Button>
              </div>
            ) : (
              chats.map(chat => (
                <button
                  key={chat.id}
                  onClick={() => setCurrentChat(chat)}
                  className={`w-full p-2 rounded-lg mb-1 text-left transition-colors ${
                    currentChat?.id === chat.id 
                      ? 'bg-gray-100' 
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white text-xs flex items-center justify-center flex-shrink-0">
                      <Bot className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {chat.title}
                        </p>
                        <span className="text-xs text-gray-400">
                          {formatTime(chat.timestamp)}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 truncate">
                        {chat.preview || "No messages yet"}
                      </p>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </ScrollArea>

        {/* Sidebar Footer */}
        <div className="p-3 border-t">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center">
              <User className="h-4 w-4 text-gray-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">John Doe</p>
              <p className="text-xs text-gray-500 truncate">john@example.com</p>
            </div>
            <Button variant="ghost" size="icon" className="h-7 w-7">
              <Settings className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Chat Area - Reduced max width */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Chat Header */}
        {currentChat && (
          <div className="bg-white border-b px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white flex items-center justify-center">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold truncate">{currentChat.title}</h3>
                  <p className="text-xs text-gray-500">AI Assistant • {currentMode.name} mode</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
              >
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Messages Area */}
        {currentChat ? (
          <div className="flex-1 bg-gray-50 overflow-y-auto">
            <div className="max-w-3xl mx-auto px-4 py-4">
              {currentChat.messages.length === 0 ? (
                <div className="text-center py-20">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <Sparkles className="h-10 w-10 text-white" />
                  </div>
                  <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                    How can I help you today?
                  </h2>
                  <p className="text-gray-600 mb-8">
                    I'm here to assist with any questions or tasks you have
                  </p>
                  <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
                    {[
                      "Explain a concept",
                      "Help with analysis",
                      "Generate ideas",
                      "Review documents"
                    ].map((suggestion, index) => (
                      <button
                        key={index}
                        onClick={() => setInput(suggestion)}
                        className="p-3 rounded-xl border border-gray-200 hover:border-gray-300 hover:bg-white transition-all text-sm text-gray-700"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {groupMessagesByDate(currentChat.messages).map(group => 
                    renderMessageGroup(group.messages, group.date)
                  )}
                </>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center px-4">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <Sparkles className="h-10 w-10 text-white" />
              </div>
              <h1 className="text-2xl font-semibold text-gray-900 mb-2">
                Welcome to AI Chat
              </h1>
              <p className="text-gray-600 mb-4 text-sm">
                Select a conversation or start a new one
              </p>
              <Button onClick={createNewChat}>
                <Plus className="h-4 w-4 mr-2" />
                Start New Chat
              </Button>
            </div>
          </div>
        )}

        {/* Input Area - Fixed at bottom */}
        {currentChat && (
          <div className="bg-white border-t px-4 py-3">
            <div className="max-w-3xl mx-auto">
              <div className="flex items-end gap-2 sm:gap-3">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                  accept="image/*,.pdf,.doc,.docx,.txt"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleFileSelect}
                  disabled={isLoading}
                  className="mb-1 flex-shrink-0"
                >
                  <Paperclip className="h-4 w-4 sm:h-5 sm:w-5" />
                </Button>
                <div className="flex-1">
                  <Input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type your message..."
                    disabled={isLoading || isTyping}
                    className="bg-gray-50 border-0 focus:bg-white focus:ring-2 focus:ring-blue-500/20 rounded-xl px-3 py-2 sm:px-4 sm:py-3 text-sm sm:text-base"
                  />
                </div>
                <Button
                  onClick={handleSend}
                  disabled={!input.trim() || isLoading || isTyping}
                  size="icon"
                  className="mb-1 flex-shrink-0"
                >
                  <Send className="h-4 w-4 sm:h-5 sm:w-5" />
                </Button>
              </div>
              <p className="text-xs text-gray-400 text-center mt-1.5 hidden sm:block">
                AI may make mistakes. Please verify important information.
              </p>
            </div>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}