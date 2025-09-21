import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { User, Save, Camera, Settings, Shield, Bell, Menu } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface Profile {
  id: string;
  user_id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  status: string;
  created_at: string;
}

export function UserProfile({ onMenuClick }: { onMenuClick?: () => void }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    display_name: '',
    bio: '',
    status: 'online'
  });

  useEffect(() => {
    if (user) {
      loadDummyProfile();
    }
  }, [user]);

  const loadDummyProfile = () => {
    if (!user) return;

    const dummyProfile: Profile = {
      id: user.id,
      user_id: user.id,
      username: user.email?.split('@')[0] || 'user',
      display_name: user.user_metadata?.display_name || user.email?.split('@')[0] || 'Demo User',
      avatar_url: user.user_metadata?.avatar_url || null,
      bio: 'Welcome to ChatFlow! This is a demo profile.',
      status: 'online',
      created_at: new Date().toISOString()
    };

    setProfile(dummyProfile);
    setFormData({
      display_name: dummyProfile.display_name || '',
      bio: dummyProfile.bio || '',
      status: dummyProfile.status || 'online'
    });
  };

  const updateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;

    setLoading(true);
    
    // Simulate API delay
    setTimeout(() => {
      // Update profile locally
      const updatedProfile = {
        ...profile,
        display_name: formData.display_name,
        bio: formData.bio,
        status: formData.status
      };
      
      setProfile(updatedProfile);
      setLoading(false);

      toast({
        title: "Profile updated!",
        description: "Your profile has been updated successfully.",
      });
    }, 1000);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'text-chat-online';
      case 'away': return 'text-chat-away';
      case 'busy': return 'text-chat-busy';
      default: return 'text-muted-foreground';
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'online': return 'default';
      case 'away': return 'secondary';
      case 'busy': return 'destructive';
      default: return 'outline';
    }
  };

  if (!profile) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-gradient-primary flex items-center justify-center mb-4">
            <User className="w-8 h-8 text-primary-foreground" />
          </div>
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-gradient-chat p-3 sm:p-4 lg:p-6 overflow-y-auto">
      {/* Mobile Header */}
      {onMenuClick && (
        <div className="lg:hidden mb-4 flex items-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={onMenuClick}
            className="p-1 mr-2"
          >
            <Menu className="w-4 h-4" />
          </Button>
          <h1 className="text-lg font-bold">Profile Settings</h1>
        </div>
      )}

      <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">Profile Settings</h1>
          <p className="text-muted-foreground text-sm sm:text-base">Manage your account and preferences</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Profile Overview */}
          <Card className="lg:col-span-1">
            <CardHeader className="text-center p-4 sm:p-6">
              <div className="relative inline-block mb-3 sm:mb-4">
                <Avatar className="w-20 h-20 sm:w-24 sm:h-24 mx-auto">
                  <AvatarImage src={profile.avatar_url || ""} />
                  <AvatarFallback className="bg-gradient-primary text-primary-foreground text-lg sm:text-2xl">
                    {profile.display_name?.charAt(0) || profile.username?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <Button
                  size="sm"
                  variant="secondary"
                  className="absolute -bottom-1 -right-1 sm:-bottom-2 sm:-right-2 rounded-full p-1.5 sm:p-2"
                >
                  <Camera className="w-3 h-3 sm:w-4 sm:h-4" />
                </Button>
              </div>
              <CardTitle className="text-lg sm:text-xl">{profile.display_name || profile.username}</CardTitle>
              <CardDescription className="text-sm">@{profile.username}</CardDescription>
              <Badge variant={getStatusBadgeVariant(profile.status)} className="mt-2">
                <div className={`w-2 h-2 rounded-full mr-2 ${
                  profile.status === 'online' ? 'bg-chat-online' :
                  profile.status === 'away' ? 'bg-chat-away' :
                  profile.status === 'busy' ? 'bg-chat-busy' : 'bg-muted'
                }`} />
                {profile.status?.charAt(0).toUpperCase() + profile.status?.slice(1)}
              </Badge>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Joined:</span>
                  <span className="text-xs sm:text-sm">{new Date(profile.created_at).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Email:</span>
                  <span className="truncate text-xs sm:text-sm">{user?.email}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Profile Form */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            <Card>
              <CardHeader className="p-4 sm:p-6">
                <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
                  <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>Basic Information</span>
                </CardTitle>
                <CardDescription className="text-sm">
                  Update your profile information and status
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                <form onSubmit={updateProfile} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="username" className="text-sm">Username</Label>
                      <Input
                        id="username"
                        value={profile.username}
                        disabled
                        className="bg-muted text-sm"
                      />
                      <p className="text-xs text-muted-foreground">Username cannot be changed</p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="display_name" className="text-sm">Display Name</Label>
                      <Input
                        id="display_name"
                        value={formData.display_name}
                        onChange={(e) => setFormData(prev => ({ ...prev, display_name: e.target.value }))}
                        placeholder="Your display name"
                        className="text-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bio" className="text-sm">Bio</Label>
                    <Textarea
                      id="bio"
                      value={formData.bio}
                      onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                      placeholder="Tell us about yourself..."
                      rows={3}
                      className="text-sm resize-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="status" className="text-sm">Status</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}
                    >
                      <SelectTrigger className="text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="online">
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 rounded-full bg-chat-online" />
                            <span>Online</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="away">
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 rounded-full bg-chat-away" />
                            <span>Away</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="busy">
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 rounded-full bg-chat-busy" />
                            <span>Busy</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="offline">
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 rounded-full bg-muted" />
                            <span>Offline</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button 
                    type="submit" 
                    disabled={loading}
                    className="bg-gradient-primary hover:opacity-90 transition-all duration-200 w-full sm:w-auto"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {loading ? 'Saving...' : 'Save Changes'}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Additional Settings */}
            <Card>
              <CardHeader className="p-4 sm:p-6">
                <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
                  <Shield className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>Privacy & Security</span>
                </CardTitle>
                <CardDescription className="text-sm">
                  Manage your privacy and security settings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4 p-4 sm:p-6">
                <div className="flex items-center justify-between p-3 sm:p-4 border rounded-lg">
                  <div className="min-w-0">
                    <h4 className="font-medium text-sm sm:text-base">Profile Visibility</h4>
                    <p className="text-xs sm:text-sm text-muted-foreground">Who can see your profile information</p>
                  </div>
                  <Badge variant="outline" className="ml-2 flex-shrink-0">Everyone</Badge>
                </div>
                
                <div className="flex items-center justify-between p-3 sm:p-4 border rounded-lg">
                  <div className="min-w-0">
                    <h4 className="font-medium text-sm sm:text-base">Online Status</h4>
                    <p className="text-xs sm:text-sm text-muted-foreground">Show when you're online to friends</p>
                  </div>
                  <Badge variant="outline" className="ml-2 flex-shrink-0">Friends Only</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="p-4 sm:p-6">
                <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
                  <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>Notifications</span>
                </CardTitle>
                <CardDescription className="text-sm">
                  Configure your notification preferences
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4 p-4 sm:p-6">
                <div className="flex items-center justify-between p-3 sm:p-4 border rounded-lg">
                  <div className="min-w-0">
                    <h4 className="font-medium text-sm sm:text-base">Message Notifications</h4>
                    <p className="text-xs sm:text-sm text-muted-foreground">Get notified about new messages</p>
                  </div>
                  <Badge variant="default" className="ml-2 flex-shrink-0">Enabled</Badge>
                </div>
                
                <div className="flex items-center justify-between p-3 sm:p-4 border rounded-lg">
                  <div className="min-w-0">
                    <h4 className="font-medium text-sm sm:text-base">Friend Requests</h4>
                    <p className="text-xs sm:text-sm text-muted-foreground">Get notified about friend requests</p>
                  </div>
                  <Badge variant="default" className="ml-2 flex-shrink-0">Enabled</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}