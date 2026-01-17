import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { User, Bot } from "lucide-react";

interface MessageBubbleProps {
  role: "user" | "assistant";
  content: string;
}

export function MessageBubble({ role, content }: MessageBubbleProps) {
  const isUser = role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "flex w-full gap-3 md:gap-4 max-w-3xl mx-auto p-4 md:p-6 rounded-2xl transition-colors",
        isUser ? "bg-transparent" : "bg-white shadow-sm border border-border/50"
      )}
    >
      <div className={cn(
        "w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm",
        isUser ? "bg-primary text-primary-foreground" : "bg-emerald-600 text-white"
      )}>
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-5 h-5" />}
      </div>
      
      <div className="flex-1 space-y-2 overflow-hidden">
        <div className={cn("font-semibold text-sm", isUser ? "text-primary" : "text-emerald-700")}>
          {isUser ? "You" : "Hanyang AI"}
        </div>
        <div className="prose prose-sm md:prose-base max-w-none text-foreground break-words">
          <ReactMarkdown>{content}</ReactMarkdown>
        </div>
      </div>
    </motion.div>
  );
}

export function LoadingBubble() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex w-full gap-4 max-w-3xl mx-auto p-6 rounded-2xl bg-white shadow-sm border border-border/50"
    >
      <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
        <Bot className="w-5 h-5" />
      </div>
      <div className="flex-1 space-y-2">
        <div className="font-semibold text-sm text-emerald-700">Hanyang AI</div>
        <div className="flex gap-1.5 pt-1">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:-0.3s]" />
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:-0.15s]" />
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" />
        </div>
      </div>
    </motion.div>
  );
}
