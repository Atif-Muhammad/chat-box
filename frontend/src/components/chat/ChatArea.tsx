import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Send, Phone, Video, MoreVertical, Smile, Menu } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface Message {
  id: string;
  content: string;
  sender_id: string;
  created_at: string;
  sender_profile: {
    username: string;
    display_name: string | null;
    avatar_url: string | null;
  };
}

interface ChatAreaProps {
  conversationId: string | null;
  onMenuClick?: () => void;
}

export function ChatArea({ conversationId, onMenuClick }: ChatAreaProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [otherUser, setOtherUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (conversationId && conversationId.startsWith('dm-')) {
      const friendId = conversationId.replace('dm-', '');
      fetchDMMessages(friendId);
      fetchOtherUser(friendId);
    } else if (conversationId && conversationId.startsWith('group-')) {
      fetchGroupMessages(conversationId);
      fetchGroupInfo(conversationId);
    } else {
      setMessages([]);
      setOtherUser(null);
    }
  }, [conversationId]);

  const fetchOtherUser = (friendId: string) => {
    // Dummy user data based on friend ID
    const dummyUsers = {
      'friend-1': {
        id: 'alice-id',
        display_name: 'Alice Wonder',
        username: 'alice_wonder',
        avatar_url: null,
        status: 'online'
      },
      'friend-2': {
        id: 'bob-id',
        display_name: 'Bob the Builder',
        username: 'bob_builder',
        avatar_url: null,
        status: 'away'
      },
      'friend-3': {
        id: 'charlie-id',
        display_name: 'Charlie Coder',
        username: 'charlie_coder',
        avatar_url: null,
        status: 'busy'
      }
    };

    setOtherUser(dummyUsers[friendId as keyof typeof dummyUsers] || {
      id: friendId,
      display_name: 'Friend',
      username: 'friend',
      avatar_url: null,
      status: 'online'
    });
  };

  const fetchDMMessages = (friendId: string) => {
    if (!user) return;

    const messagesByFriend = {
      'friend-1': [
        {
          id: '1',
          content: 'Hey there! 👋 How are you doing?',
          sender_id: 'alice-id',
          created_at: new Date(Date.now() - 3600000).toISOString(),
          sender_profile: {
            username: 'alice_wonder',
            display_name: 'Alice Wonder',
            avatar_url: null
          }
        },
        {
          id: '2',
          content: 'I\'m doing great! Just working on a new design project 🎨',
          sender_id: user.id,
          created_at: new Date(Date.now() - 1800000).toISOString(),
          sender_profile: {
            username: user.email?.split('@')[0] || 'user',
            display_name: user.user_metadata?.display_name || 'You',
            avatar_url: user.user_metadata?.avatar_url || null
          }
        }
      ],
      'friend-2': [
        {
          id: '3',
          content: 'Ready for the weekend? 🏖️',
          sender_id: 'bob-id',
          created_at: new Date(Date.now() - 7200000).toISOString(),
          sender_profile: {
            username: 'bob_builder',
            display_name: 'Bob the Builder',
            avatar_url: null
          }
        },
        {
          id: '4',
          content: 'Absolutely! Any plans?',
          sender_id: user.id,
          created_at: new Date(Date.now() - 3600000).toISOString(),
          sender_profile: {
            username: user.email?.split('@')[0] || 'user',
            display_name: user.user_metadata?.display_name || 'You',
            avatar_url: user.user_metadata?.avatar_url || null
          }
        }
      ]
    };

    setMessages(messagesByFriend[friendId as keyof typeof messagesByFriend] || [
      {
        id: '1',
        content: 'Hey! Nice to meet you 👋',
        sender_id: friendId,
        created_at: new Date(Date.now() - 3600000).toISOString(),
        sender_profile: {
          username: 'friend',
          display_name: 'Friend',
          avatar_url: null
        }
      }
    ]);
  };

  const fetchGroupMessages = (groupId: string) => {
    if (!user) return;

    // Demo group messages
    const groupMessages = {
      'group-1': [
        {
          id: '1',
          content: 'Hey team! Ready for our new project? 🚀',
          sender_id: 'alice-id',
          created_at: new Date(Date.now() - 7200000).toISOString(),
          sender_profile: {
            username: 'alice_wonder',
            display_name: 'Alice Wonder',
            avatar_url: null
          }
        },
        {
          id: '2',
          content: 'Absolutely! What\'s the timeline looking like?',
          sender_id: 'bob-id',
          created_at: new Date(Date.now() - 6300000).toISOString(),
          sender_profile: {
            username: 'bob_builder',
            display_name: 'Bob the Builder',
            avatar_url: null
          }
        },
        {
          id: '3',
          content: 'I can start working on the backend architecture',
          sender_id: user.id,
          created_at: new Date(Date.now() - 5400000).toISOString(),
          sender_profile: {
            username: user.email?.split('@')[0] || 'user',
            display_name: user.user_metadata?.display_name || 'You',
            avatar_url: user.user_metadata?.avatar_url || null
          }
        },
        {
          id: '4',
          content: 'Perfect! Let\'s sync up tomorrow morning',
          sender_id: 'alice-id',
          created_at: new Date(Date.now() - 3600000).toISOString(),
          sender_profile: {
            username: 'alice_wonder',
            display_name: 'Alice Wonder',
            avatar_url: null
          }
        }
      ],
      'group-2': [
        {
          id: '5',
          content: 'Anyone up for hiking this weekend?',
          sender_id: 'bob-id',
          created_at: new Date(Date.now() - 10800000).toISOString(),
          sender_profile: {
            username: 'bob_builder',
            display_name: 'Bob the Builder',
            avatar_url: null
          }
        },
        {
          id: '6',
          content: 'Count me in! Which trail were you thinking?',
          sender_id: 'alice-id',
          created_at: new Date(Date.now() - 9000000).toISOString(),
          sender_profile: {
            username: 'alice_wonder',
            display_name: 'Alice Wonder',
            avatar_url: null
          }
        },
        {
          id: '7',
          content: 'I\'m free Saturday morning!',
          sender_id: user.id,
          created_at: new Date(Date.now() - 7200000).toISOString(),
          sender_profile: {
            username: user.email?.split('@')[0] || 'user',
            display_name: user.user_metadata?.display_name || 'You',
            avatar_url: user.user_metadata?.avatar_url || null
          }
        }
      ]
    };

    setMessages(groupMessages[groupId as keyof typeof groupMessages] || []);
  };

  const fetchGroupInfo = (groupId: string) => {
    const groupInfo = {
      'group-1': {
        id: 'group-1',
        display_name: 'Team Alpha',
        username: 'team-alpha',
        avatar_url: null,
        status: 'active'
      },
      'group-2': {
        id: 'group-2',
        display_name: 'Weekend Plans',
        username: 'weekend-plans',
        avatar_url: null,
        status: 'active'
      }
    };

    setOtherUser(groupInfo[groupId as keyof typeof groupInfo] || null);
  };

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !conversationId || !user) return;

    setLoading(true);
    try {
      // Add the message locally for demo
      const messageToAdd: Message = {
        id: Date.now().toString(),
        content: newMessage,
        sender_id: user.id,
        created_at: new Date().toISOString(),
        sender_profile: {
          username: user.email?.split('@')[0] || 'user',
          display_name: user.user_metadata?.display_name || 'You',
          avatar_url: user.user_metadata?.avatar_url || null
        }
      };

      setMessages(prev => [...prev, messageToAdd]);
      setNewMessage("");

      toast({
        title: "Message sent!",
        description: "Your message has been delivered.",
      });
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!conversationId) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gradient-chat">
        <div className="text-center space-y-4">
          <div className="w-20 h-20 mx-auto rounded-full bg-gradient-primary flex items-center justify-center">
            <Send className="w-10 h-10 text-primary-foreground" />
          </div>
          <div>
            <h2 className="text-2xl font-bold mb-2">Welcome to ChatFlow</h2>
            <p className="text-muted-foreground">Select a conversation to start chatting</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-background">
      {/* Chat Header */}
      {otherUser && (
        <div className="p-3 sm:p-4 border-b border-border bg-card">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
              {onMenuClick && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onMenuClick}
                  className="lg:hidden p-1 mr-1"
                >
                  <Menu className="w-4 h-4" />
                </Button>
              )}
              <Avatar className="w-8 h-8 sm:w-10 sm:h-10 flex-shrink-0">
                <AvatarImage src={otherUser.avatar_url || ""} />
                <AvatarFallback className="bg-gradient-primary text-primary-foreground text-xs sm:text-sm">
                  {otherUser.display_name?.charAt(0) || otherUser.username?.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-sm sm:text-base truncate">{otherUser.display_name || otherUser.username}</h3>
                <div className="flex items-center space-x-1">
                  <div className={`w-2 h-2 rounded-full ${
                    otherUser.status === 'online' ? 'bg-chat-online' :
                    otherUser.status === 'away' ? 'bg-chat-away' :
                    otherUser.status === 'busy' ? 'bg-chat-busy' : 'bg-muted'
                  }`} />
                  <span className="text-xs sm:text-sm text-muted-foreground capitalize truncate">{otherUser.status || 'offline'}</span>
                </div>
              </div>
            </div>
            <div className="flex space-x-1 sm:space-x-2 flex-shrink-0">
              <Button variant="ghost" size="sm" className="p-1.5 sm:p-2">
                <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </Button>
              <Button variant="ghost" size="sm" className="p-1.5 sm:p-2">
                <Video className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </Button>
              <Button variant="ghost" size="sm" className="p-1.5 sm:p-2">
                <MoreVertical className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Messages */}
      <ScrollArea className="flex-1 p-3 sm:p-4">
        <div className="space-y-3 sm:space-y-4">
          {messages.map((message) => {
            const isOwn = message.sender_id === user?.id;
            return (
              <div
                key={message.id}
                className={`flex ${isOwn ? 'justify-end' : 'justify-start'} animate-fade-in`}
              >
                <div className={`flex space-x-2 max-w-[85%] sm:max-w-[70%] ${isOwn ? 'flex-row-reverse space-x-reverse' : ''}`}>
                  {!isOwn && (
                    <Avatar className="w-6 h-6 sm:w-8 sm:h-8 flex-shrink-0">
                      <AvatarImage src={message.sender_profile.avatar_url || ""} />
                      <AvatarFallback className="bg-gradient-primary text-primary-foreground text-xs">
                        {message.sender_profile.display_name?.charAt(0) || message.sender_profile.username?.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div className={`space-y-1 ${isOwn ? 'items-end' : 'items-start'} flex flex-col`}>
                    {!isOwn && (
                      <span className="text-xs text-muted-foreground font-medium px-1">
                        {message.sender_profile.display_name || message.sender_profile.username}
                      </span>
                    )}
                    <div
                      className={`px-3 py-2 sm:px-4 sm:py-2 rounded-2xl ${
                        isOwn
                          ? 'bg-gradient-message text-primary-foreground'
                          : 'bg-chat-message-other hover:bg-chat-message-hover transition-colors'
                      }`}
                    >
                      <p className="text-sm break-words">{message.content}</p>
                    </div>
                    <span className="text-xs text-muted-foreground px-1">
                      {format(new Date(message.created_at), 'HH:mm')}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Message Input */}
      <div className="p-3 sm:p-4 border-t border-border bg-card">
        <form onSubmit={sendMessage} className="flex space-x-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="flex-shrink-0 p-1.5 sm:p-2"
          >
            <Smile className="w-4 h-4 sm:w-5 sm:h-5" />
          </Button>
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 transition-all duration-200 focus:ring-2 focus:ring-primary/20 h-9 sm:h-10 text-sm"
            disabled={loading}
          />
          <Button
            type="submit"
            disabled={!newMessage.trim() || loading}
            className="bg-gradient-primary hover:opacity-90 transition-all duration-200 flex-shrink-0 h-9 w-9 sm:h-10 sm:w-10 p-0"
          >
            <Send className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}