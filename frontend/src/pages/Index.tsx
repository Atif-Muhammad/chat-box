import { useAuth } from "@/contexts/AuthContext";
import { AuthForm } from "@/components/auth/AuthForm";
import { ChatLayout } from "@/components/chat/ChatLayout";

const Index = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-chat">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-gradient-primary flex items-center justify-center mb-4 animate-pulse">
            <div className="w-8 h-8 bg-primary-foreground rounded-full" />
          </div>
          <p className="text-muted-foreground">Loading ChatFlow...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthForm />;
  }

  return <ChatLayout />;
};

export default Index;
