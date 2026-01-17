import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MessageSquarePlus, MessageSquare, LayoutDashboard, User, GraduationCap, BookOpen } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useConversations, useCreateConversation } from "@/hooks/use-chat";
import hanyangLogo from "@assets/stock_images/hanyang_university_l_d2410ef4.jpg";

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> {}

export function Sidebar({ className }: SidebarProps) {
  const [location, setLocation] = useLocation();
  const { data: conversations, isLoading } = useConversations();
  const createConversation = useCreateConversation();

  const handleNewChat = () => {
    createConversation.mutate("새 대화", {
      onSuccess: (data) => {
        setLocation(`/chat/${data.id}`);
      },
    });
  };

  const isAdmin = location === "/admin";

  return (
    <div className={cn("pb-12 w-64 border-r bg-sidebar/50 backdrop-blur-xl flex flex-col h-screen", className)}>
      <div className="space-y-4 py-4 flex-1 flex flex-col">
        <div className="px-4 py-2">
          <div className="flex items-center gap-3 mb-4">
            <img 
              src={hanyangLogo} 
              alt="한양대학교 로고" 
              className="w-12 h-12 rounded-lg object-cover shadow-md"
            />
            <div>
              <h2 className="text-lg font-bold tracking-tight text-primary">한양 AI</h2>
              <p className="text-xs text-muted-foreground">학사 도우미</p>
            </div>
          </div>
          
          <Card className="p-3 mb-4 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
            <div className="flex items-center gap-3 mb-2">
              <Avatar className="h-10 w-10 border-2 border-primary/30">
                <AvatarFallback className="bg-primary/10 text-primary">
                  <User className="w-5 h-5" />
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">김한양</p>
                <p className="text-xs text-muted-foreground">2024123456</p>
              </div>
            </div>
            <div className="space-y-1 text-xs">
              <div className="flex items-center gap-2 text-muted-foreground">
                <GraduationCap className="w-3 h-3" />
                <span>컴퓨터소프트웨어학부</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <BookOpen className="w-3 h-3" />
                <span>3학년 2학기 재학</span>
              </div>
            </div>
          </Card>

          <Button 
            onClick={handleNewChat} 
            className="w-full justify-start gap-2 shadow-md transition-all hover:shadow-lg hover:-translate-y-0.5"
            disabled={createConversation.isPending}
            data-testid="button-new-chat"
          >
            <MessageSquarePlus className="w-4 h-4" />
            {createConversation.isPending ? "생성 중..." : "새 대화"}
          </Button>
        </div>
        
        <div className="flex-1 px-4 overflow-hidden flex flex-col">
          <h3 className="mb-2 px-2 text-xs font-semibold uppercase text-muted-foreground tracking-wider">
            대화 기록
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
                  <p className="text-sm text-muted-foreground px-2 py-4 text-center">대화가 없습니다</p>
                )}
                {conversations?.map((chat) => (
                  <Link 
                    key={chat.id} 
                    href={`/chat/${chat.id}`}
                    data-testid={`link-chat-${chat.id}`}
                    className={cn(
                      "w-full justify-start font-normal flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors",
                      location === `/chat/${chat.id}` 
                        ? "bg-secondary text-secondary-foreground font-medium shadow-sm" 
                        : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                    )}
                  >
                    <MessageSquare className="w-4 h-4 shrink-0" />
                    <span className="truncate">{chat.title || "새 대화"}</span>
                  </Link>
                ))}
              </div>
            </ScrollArea>
          )}
        </div>

        <div className="px-4 mt-auto pt-4 border-t">
          <Link 
            href="/admin" 
            data-testid="link-admin"
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors",
              isAdmin 
                ? "bg-primary text-primary-foreground shadow-md" 
                : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
            )}
          >
            <LayoutDashboard className="w-4 h-4" />
            관리자 대시보드
          </Link>
        </div>
      </div>
    </div>
  );
}
