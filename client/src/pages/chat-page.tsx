import { useEffect, useRef, useState } from "react";
import { useParams } from "wouter";
import { useConversation, useSendMessage } from "@/hooks/use-chat";
import { Sidebar } from "@/components/layout/Sidebar";
import { MessageBubble, LoadingBubble } from "@/components/chat/MessageBubble";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SendHorizontal, Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export default function ChatPage() {
  const { id } = useParams();
  const conversationId = id ? parseInt(id) : null;
  
  const { data, isLoading } = useConversation(conversationId);
  const sendMessage = useSendMessage();
  
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  
  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [data?.messages, sendMessage.isPending]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || !conversationId || sendMessage.isPending) return;
    
    sendMessage.mutate({ conversationId, content: input });
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Desktop Sidebar */}
      <Sidebar className="hidden md:flex w-72" />

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full relative">
        {/* Mobile Header */}
        <div className="md:hidden p-4 border-b bg-white flex items-center justify-between">
          <h1 className="font-display font-bold text-primary">한양 AI</h1>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" data-testid="button-mobile-menu">
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-72">
              <Sidebar className="border-none w-full" />
            </SheetContent>
          </Sheet>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 scrollbar-hide">
          {!conversationId ? (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-4 max-w-lg mx-auto">
              <div className="w-24 h-24 bg-gradient-to-br from-primary/20 to-primary/5 rounded-full flex items-center justify-center mb-4 shadow-lg">
                <span className="text-5xl">🎓</span>
              </div>
              <h2 className="text-2xl font-bold text-foreground">한양대학교 AI 학사 도우미</h2>
              <p className="text-muted-foreground">
                왼쪽 사이드바에서 대화를 선택하거나 새 대화를 시작해 주세요.
                수강신청, 장학금, 도서관 이용 등 학사 정보를 도와드립니다.
              </p>
            </div>
          ) : isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : (
            <>
              {data?.messages.map((msg) => (
                <MessageBubble 
                  key={msg.id} 
                  role={msg.role as "user" | "assistant"} 
                  content={msg.content} 
                />
              ))}
              {sendMessage.isPending && <LoadingBubble />}
              <div ref={bottomRef} className="h-4" />
            </>
          )}
        </div>

        {/* Input Area */}
        {conversationId && (
          <div className="p-4 md:p-6 bg-white/80 backdrop-blur-md border-t">
            <div className="max-w-3xl mx-auto relative flex gap-2">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="수강신청, 장학금, 학사일정 등 궁금한 점을 물어보세요..."
                className="min-h-[60px] max-h-[180px] resize-none pr-14 py-4 rounded-xl shadow-sm border-border/50 focus:border-primary focus:ring-primary/20"
                data-testid="input-message"
              />
              <Button 
                onClick={() => handleSubmit()} 
                disabled={!input.trim() || sendMessage.isPending}
                size="icon"
                className="absolute right-2 bottom-2 h-10 w-10 rounded-lg bg-primary hover:bg-primary/90 shadow-md transition-all hover:scale-105"
                data-testid="button-send"
              >
                <SendHorizontal className="w-5 h-5" />
              </Button>
            </div>
            <p className="text-center text-xs text-muted-foreground mt-3">
              AI가 생성한 답변은 부정확할 수 있습니다. 중요한 학사 정보는 반드시 확인해 주세요.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
