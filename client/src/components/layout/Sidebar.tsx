import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageSquarePlus, MessageSquare, LayoutDashboard } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useConversations, useCreateConversation } from "@/hooks/use-chat";

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> {}

export function Sidebar({ className }: SidebarProps) {
  const [location, setLocation] = useLocation();
  const { data: conversations, isLoading } = useConversations();
  const createConversation = useCreateConversation();

  const handleNewChat = () => {
    createConversation.mutate("New Chat", {
      onSuccess: (data) => {
        setLocation(`/chat/${data.id}`);
      },
    });
  };

  // Check if we are in admin mode to highlight link
  const isAdmin = location === "/admin";

  return (
    <div className={cn("pb-12 w-64 border-r bg-sidebar/50 backdrop-blur-xl flex flex-col h-screen", className)}>
      <div className="space-y-4 py-4 flex-1 flex flex-col">
        <div className="px-4 py-2">
          <h2 className="mb-2 px-2 text-xl font-bold tracking-tight text-primary flex items-center gap-2">
            <span className="text-2xl">🎓</span> Hanyang AI
          </h2>
          <Button 
            onClick={handleNewChat} 
            className="w-full justify-start gap-2 mt-4 shadow-md transition-all hover:shadow-lg hover:-translate-y-0.5"
            disabled={createConversation.isPending}
          >
            <MessageSquarePlus className="w-4 h-4" />
            {createConversation.isPending ? "Creating..." : "New Chat"}
          </Button>
        </div>
        
        <div className="flex-1 px-4 overflow-hidden flex flex-col">
          <h3 className="mb-2 px-2 text-xs font-semibold uppercase text-muted-foreground tracking-wider">
            History
          </h3>
          {isLoading ? (
            <div className="space-y-2 px-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-9 bg-muted/50 rounded-md animate-pulse" />
              ))}
            </div>
          ) : (
            <ScrollArea className="flex-1 -mx-2">
              <div className="space-y-1 p-2">
                {conversations?.length === 0 && (
                  <p className="text-sm text-muted-foreground px-2 py-4 text-center">No chats yet</p>
                )}
                {conversations?.map((chat) => (
                  <Link 
                    key={chat.id} 
                    href={`/chat/${chat.id}`}
                    className={cn(
                      "w-full justify-start font-normal flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors",
                      location === `/chat/${chat.id}` 
                        ? "bg-secondary text-secondary-foreground font-medium shadow-sm" 
                        : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                    )}
                  >
                    <MessageSquare className="w-4 h-4 shrink-0" />
                    <span className="truncate">{chat.title || "New Chat"}</span>
                  </Link>
                ))}
              </div>
            </ScrollArea>
          )}
        </div>

        <div className="px-4 mt-auto pt-4 border-t">
          <Link 
            href="/admin" 
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors",
              isAdmin 
                ? "bg-primary text-primary-foreground shadow-md" 
                : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
            )}
          >
            <LayoutDashboard className="w-4 h-4" />
            Admin Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
