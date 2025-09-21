import { useState } from "react";
import { Sidebar } from "./Sidebar";
import { ChatArea } from "./ChatArea";
import { UserProfile } from "./UserProfile";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export function ChatLayout() {
  const [activeView, setActiveView] = useState<'chat' | 'profile'>('chat');
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();

  const handleViewChange = (view: 'chat' | 'profile') => {
    setActiveView(view);
    // Close sidebar on mobile when switching views
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  const handleConversationSelect = (id: string | null) => {
    setSelectedConversationId(id);
    // Close sidebar on mobile when selecting conversation
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  return (
    <div className="min-h-screen flex w-full bg-chat-bg">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-chat-sidebar border-b border-border p-4">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
          <h1 className="font-semibold">ChatFlow</h1>
          <div /> {/* Spacer */}
        </div>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-40 pt-16"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed lg:relative z-50 lg:z-auto
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        transition-transform duration-300 ease-in-out
        lg:transition-none
        pt-16 lg:pt-0
      `}>
        <Sidebar 
          onViewChange={handleViewChange}
          activeView={activeView}
          selectedConversationId={selectedConversationId}
          onConversationSelect={handleConversationSelect}
          onClose={() => setSidebarOpen(false)}
        />
      </div>
        
      {/* Main Content */}
      <main className="flex-1 flex flex-col lg:ml-0 pt-16 lg:pt-0">
        {activeView === 'chat' ? (
          <ChatArea 
            conversationId={selectedConversationId}
            onMenuClick={() => setSidebarOpen(true)}
          />
        ) : (
          <UserProfile onMenuClick={() => setSidebarOpen(true)} />
        )}
      </main>
    </div>
  );
}