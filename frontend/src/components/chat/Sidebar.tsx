import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  MessageCircle, 
  Users, 
  UserPlus, 
  Search, 
  User, 
  Settings,
  LogOut,
  Plus,
  Check,
  X
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface Profile {
  id: string;
  user_id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  status: string;
}

interface FriendRequest {
  id: string;
  sender_id: string;
  receiver_id: string;
  status: string;
  created_at: string;
  sender_profile: Profile;
  receiver_profile: Profile;
}

interface SidebarProps {
  onViewChange: (view: 'chat' | 'profile') => void;
  activeView: 'chat' | 'profile';
  selectedConversationId: string | null;
  onConversationSelect: (id: string | null) => void;
  onClose?: () => void;
}

export function Sidebar({ onViewChange, activeView, selectedConversationId, onConversationSelect, onClose }: SidebarProps) {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [friends, setFriends] = useState<Profile[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Profile[]>([]);
  const [userProfile, setUserProfile] = useState<Profile | null>(null);

  useEffect(() => {
    if (user) {
      loadDummyData();
    }
  }, [user]);

  const loadDummyData = () => {
    // Set user profile
    setUserProfile({
      id: user?.id || 'dummy-id',
      user_id: user?.id || 'dummy-id',
      username: user?.email?.split('@')[0] || 'user',
      display_name: user?.user_metadata?.display_name || user?.email?.split('@')[0] || 'Demo User',
      avatar_url: user?.user_metadata?.avatar_url || null,
      status: 'online'
    });

    // Set dummy friends
    setFriends([
      {
        id: 'friend-1',
        user_id: 'alice-id',
        username: 'alice_wonder',
        display_name: 'Alice Wonder',
        avatar_url: null,
        status: 'online'
      },
      {
        id: 'friend-2',
        user_id: 'bob-id',
        username: 'bob_builder',
        display_name: 'Bob the Builder',
        avatar_url: null,
        status: 'away'
      },
      {
        id: 'friend-3',
        user_id: 'charlie-id',
        username: 'charlie_coder',
        display_name: 'Charlie Coder',
        avatar_url: null,
        status: 'busy'
      }
    ]);

    // Set dummy groups
    setGroups([
      {
        id: 'group-1',
        name: 'Team Alpha',
        avatar: '',
        memberCount: 3,
        lastMessage: 'Alice: Great work everyone! 🚀',
        lastMessageTime: '5 min ago',
        unreadCount: 2
      },
      {
        id: 'group-2', 
        name: 'Weekend Plans',
        avatar: '',
        memberCount: 4,
        lastMessage: 'Bob: Anyone up for hiking?',
        lastMessageTime: '2 hours ago',
        unreadCount: 0
      }
    ]);

    // Set dummy friend requests
    setFriendRequests([
      {
        id: 'req-1',
        sender_id: 'david-id',
        receiver_id: user?.id || 'dummy-id',
        status: 'pending',
        created_at: new Date().toISOString(),
        sender_profile: {
          id: 'friend-4',
          user_id: 'david-id',
          username: 'david_dev',
          display_name: 'David Developer',
          avatar_url: null,
          status: 'online'
        },
        receiver_profile: {
          id: user?.id || 'dummy-id',
          user_id: user?.id || 'dummy-id',
          username: user?.email?.split('@')[0] || 'user',
          display_name: user?.user_metadata?.display_name || 'You',
          avatar_url: null,
          status: 'online'
        }
      }
    ]);
  };


  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim() === '') {
      setSearchResults([]);
      return;
    }

    // Dummy search results
    const dummyUsers = [
      {
        id: 'search-1',
        user_id: 'emma-id',
        username: 'emma_design',
        display_name: 'Emma Designer',
        avatar_url: null,
        status: 'online'
      },
      {
        id: 'search-2',
        user_id: 'frank-id',
        username: 'frank_full',
        display_name: 'Frank Fullstack',
        avatar_url: null,
        status: 'away'
      }
    ];

    const filtered = dummyUsers.filter(user => 
      user.username.toLowerCase().includes(query.toLowerCase()) ||
      user.display_name?.toLowerCase().includes(query.toLowerCase())
    );

    setSearchResults(filtered);
  };

  const sendFriendRequest = (receiverId: string) => {
    if (!user) return;

    toast({
      title: "Friend request sent!",
      description: "Your friend request has been sent successfully.",
    });
    setSearchQuery("");
    setSearchResults([]);
  };

  const respondToFriendRequest = (requestId: string, response: 'accepted' | 'declined') => {
    if (!user) return;

    if (response === 'accepted') {
      // Add to friends list
      const request = friendRequests.find(req => req.id === requestId);
      if (request) {
        setFriends(prev => [...prev, request.sender_profile]);
      }
    }

    // Remove from friend requests
    setFriendRequests(prev => prev.filter(req => req.id !== requestId));

    toast({
      title: response === 'accepted' ? "Friend request accepted!" : "Friend request declined",
      description: response === 'accepted' ? "You are now friends!" : "Friend request has been declined.",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-chat-online';
      case 'away': return 'bg-chat-away';
      case 'busy': return 'bg-chat-busy';
      default: return 'bg-muted';
    }
  };

  const pendingRequests = friendRequests.filter(req => req.receiver_id === user?.id);
  const sentRequests = friendRequests.filter(req => req.sender_id === user?.id);

  return (
    <div className="w-80 sm:w-64 md:w-72 lg:w-80 bg-chat-sidebar border-r border-border flex flex-col h-screen">
      {/* Header */}
      <div className="p-3 sm:p-4 border-b border-border">
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
            <Avatar className="w-8 h-8 sm:w-10 sm:h-10 flex-shrink-0">
              <AvatarImage src={userProfile?.avatar_url || ""} />
              <AvatarFallback className="bg-gradient-primary text-primary-foreground text-xs sm:text-sm">
                {userProfile?.display_name?.charAt(0) || userProfile?.username?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-xs sm:text-sm truncate">{userProfile?.display_name || userProfile?.username}</p>
              <div className="flex items-center space-x-1">
                <div className={`w-2 h-2 rounded-full ${getStatusColor(userProfile?.status || 'offline')}`} />
                <span className="text-xs text-muted-foreground capitalize truncate">{userProfile?.status || 'offline'}</span>
              </div>
            </div>
          </div>
          <div className="flex space-x-1 flex-shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onViewChange('profile')}
              className={`p-1.5 sm:p-2 ${activeView === 'profile' ? 'bg-accent' : ''}`}
            >
              <Settings className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={signOut}
              className="p-1.5 sm:p-2 text-destructive hover:text-destructive"
            >
              <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="chats" className="flex-1 flex flex-col">
        <div className="p-3 sm:p-4 pb-0">
          <TabsList className="grid w-full grid-cols-2 h-8 sm:h-10">
            <TabsTrigger value="chats" className="text-xs sm:text-sm">
              <MessageCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Chats</span>
              <span className="sm:hidden">Chat</span>
            </TabsTrigger>
            <TabsTrigger value="friends" className="text-xs sm:text-sm">
              <Users className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Friends</span>
              <span className="sm:hidden">Friends</span>
              {pendingRequests.length > 0 && (
                <Badge variant="destructive" className="ml-1 sm:ml-2 text-xs scale-75 sm:scale-100">
                  {pendingRequests.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="chats" className="flex-1 flex flex-col mt-0 p-3 sm:p-4 pt-2">
          <div className="mb-3 sm:mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <Input
                placeholder="Search conversations..."
                className="pl-8 sm:pl-10 h-8 sm:h-10 text-sm"
              />
            </div>
          </div>
          
          <ScrollArea className="flex-1 -mr-2 sm:-mr-4">
            <div className="space-y-3 sm:space-y-4 pr-2 sm:pr-4">
              {/* Group Conversations */}
              {groups.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-1 sm:px-2">Groups</h3>
                  <div className="space-y-1">
                    {groups.map((group) => (
                      <Button
                        key={group.id}
                        variant="ghost"
                        className={`w-full justify-start p-2 sm:p-3 h-auto ${selectedConversationId === group.id ? 'bg-accent' : ''}`}
                        onClick={() => {
                          onViewChange('chat');
                          onConversationSelect(group.id);
                          onClose?.();
                        }}
                      >
                        <Avatar className="w-8 h-8 sm:w-10 sm:h-10 mr-2 sm:mr-3 flex-shrink-0">
                          <AvatarImage src={group.avatar || ""} />
                          <AvatarFallback className="bg-gradient-primary text-primary-foreground text-xs sm:text-sm">
                            {group.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 text-left min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="font-medium text-xs sm:text-sm truncate">{group.name}</p>
                            {group.unreadCount > 0 && (
                              <Badge variant="default" className="text-xs bg-gradient-primary scale-75 sm:scale-100 ml-1">
                                {group.unreadCount}
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground truncate">{group.lastMessage}</p>
                          <div className="flex items-center justify-between mt-1">
                            <span className="text-xs text-muted-foreground">{group.memberCount} members</span>
                            <span className="text-xs text-muted-foreground">{group.lastMessageTime}</span>
                          </div>
                        </div>
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {/* Direct Messages */}
              {friends.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-1 sm:px-2">Direct Messages</h3>
                  <div className="space-y-1">
                    {friends.map((friend) => (
                      <Button
                        key={friend.id}
                        variant="ghost"
                        className={`w-full justify-start p-2 sm:p-3 h-auto ${selectedConversationId === `dm-${friend.id}` ? 'bg-accent' : ''}`}
                        onClick={() => {
                          onViewChange('chat');
                          onConversationSelect(`dm-${friend.id}`);
                          onClose?.();
                        }}
                      >
                        <Avatar className="w-8 h-8 sm:w-10 sm:h-10 mr-2 sm:mr-3 flex-shrink-0">
                          <AvatarImage src={friend.avatar_url || ""} />
                          <AvatarFallback className="bg-gradient-primary text-primary-foreground text-xs sm:text-sm">
                            {friend.display_name?.charAt(0) || friend.username?.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 text-left min-w-0">
                          <p className="font-medium text-xs sm:text-sm truncate">{friend.display_name || friend.username}</p>
                          <div className="flex items-center space-x-1">
                            <div className={`w-2 h-2 rounded-full ${getStatusColor(friend.status)}`} />
                            <span className="text-xs text-muted-foreground capitalize truncate">{friend.status}</span>
                          </div>
                        </div>
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {friends.length === 0 && groups.length === 0 && (
                <div className="text-center py-6 sm:py-8 text-muted-foreground px-2">
                  <p className="text-xs sm:text-sm">No conversations yet</p>
                  <p className="text-xs">Add friends to start chatting!</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="friends" className="flex-1 flex flex-col mt-0 p-4 pt-2">
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <ScrollArea className="flex-1">
            {/* Search Results */}
            {searchResults.length > 0 && (
              <div className="mb-4">
                <h3 className="text-sm font-semibold mb-2">Search Results</h3>
                <div className="space-y-2">
                  {searchResults.map((user) => (
                    <div key={user.id} className="flex items-center justify-between p-2 rounded-lg border border-border">
                      <div className="flex items-center space-x-2">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={user.avatar_url || ""} />
                          <AvatarFallback className="bg-gradient-primary text-primary-foreground text-xs">
                            {user.display_name?.charAt(0) || user.username?.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-sm">{user.display_name || user.username}</p>
                          <p className="text-xs text-muted-foreground">@{user.username}</p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => sendFriendRequest(user.user_id)}
                        className="bg-gradient-primary hover:opacity-90"
                      >
                        <UserPlus className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
                <Separator className="my-4" />
              </div>
            )}

            {/* Pending Friend Requests */}
            {pendingRequests.length > 0 && (
              <div className="mb-4">
                <h3 className="text-sm font-semibold mb-2">Friend Requests</h3>
                <div className="space-y-2">
                  {pendingRequests.map((request) => (
                    <div key={request.id} className="p-3 rounded-lg border border-border bg-accent/10">
                      <div className="flex items-center space-x-2 mb-2">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={request.sender_profile.avatar_url || ""} />
                          <AvatarFallback className="bg-gradient-primary text-primary-foreground text-xs">
                            {request.sender_profile.display_name?.charAt(0) || request.sender_profile.username?.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-sm">{request.sender_profile.display_name || request.sender_profile.username}</p>
                          <p className="text-xs text-muted-foreground">@{request.sender_profile.username}</p>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          onClick={() => respondToFriendRequest(request.id, 'accepted')}
                          className="flex-1 bg-chat-online hover:bg-chat-online/90"
                        >
                          <Check className="w-4 h-4 mr-1" />
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => respondToFriendRequest(request.id, 'declined')}
                          className="flex-1"
                        >
                          <X className="w-4 h-4 mr-1" />
                          Decline
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
                <Separator className="my-4" />
              </div>
            )}

            {/* Sent Requests */}
            {sentRequests.length > 0 && (
              <div className="mb-4">
                <h3 className="text-sm font-semibold mb-2">Sent Requests</h3>
                <div className="space-y-2">
                  {sentRequests.map((request) => (
                    <div key={request.id} className="flex items-center justify-between p-2 rounded-lg border border-border">
                      <div className="flex items-center space-x-2">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={request.receiver_profile.avatar_url || ""} />
                          <AvatarFallback className="bg-gradient-primary text-primary-foreground text-xs">
                            {request.receiver_profile.display_name?.charAt(0) || request.receiver_profile.username?.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-sm">{request.receiver_profile.display_name || request.receiver_profile.username}</p>
                          <p className="text-xs text-muted-foreground">Request sent</p>
                        </div>
                      </div>
                      <Badge variant="secondary">Pending</Badge>
                    </div>
                  ))}
                </div>
                <Separator className="my-4" />
              </div>
            )}

            {/* Friends List */}
            <div>
              <h3 className="text-sm font-semibold mb-2">Friends ({friends.length})</h3>
              <div className="space-y-2">
                {friends.map((friend) => (
                  <div key={friend.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-accent/10">
                    <div className="flex items-center space-x-2">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={friend.avatar_url || ""} />
                        <AvatarFallback className="bg-gradient-primary text-primary-foreground">
                          {friend.display_name?.charAt(0) || friend.username?.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-sm">{friend.display_name || friend.username}</p>
                        <div className="flex items-center space-x-1">
                          <div className={`w-2 h-2 rounded-full ${getStatusColor(friend.status)}`} />
                          <span className="text-xs text-muted-foreground capitalize">{friend.status}</span>
                        </div>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        onViewChange('chat');
                        onConversationSelect(`dm-${friend.id}`);
                      }}
                    >
                      <MessageCircle className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}