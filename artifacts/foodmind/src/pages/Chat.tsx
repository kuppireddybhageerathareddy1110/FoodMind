import { useState, useRef, useEffect } from "react";
import { useSendChatMessage } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Send, Utensils, MessageSquare, Flame } from "lucide-react";
import { Link } from "wouter";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  suggestions?: string[];
  action?: string | null;
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "init",
      role: "assistant",
      content: "Hey there! I'm your FoodMind guide. Craving something specific, or need a recommendation based on what's open near you right now?",
      suggestions: ["What's the best spicy food open now?", "Find me cheap tacos", "Show me highly rated dessert trucks"]
    }
  ]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState<string | undefined>();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const chatMutation = useSendChatMessage();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = (text: string) => {
    if (!text.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), role: "user", content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput("");

    chatMutation.mutate(
      { data: { message: text, sessionId } },
      {
        onSuccess: (data) => {
          if (data.sessionId) setSessionId(data.sessionId);
          const aiMsg: Message = {
            id: Date.now().toString() + "-ai",
            role: "assistant",
            content: data.reply,
            suggestions: data.suggestions,
            action: data.action
          };
          setMessages(prev => [...prev, aiMsg]);
        }
      }
    );
  };

  const parseAction = (actionStr?: string | null) => {
    if (!actionStr) return null;
    try {
      // Basic parsing logic if backend returns structured actions
      // For example: "NAVIGATE:/trucks/1"
      if (actionStr.startsWith("NAVIGATE:")) {
        const path = actionStr.split(":")[1];
        return (
          <Button asChild className="mt-4 w-full bg-primary/20 text-primary hover:bg-primary/30 border border-primary/30">
            <Link href={path}>Go to page</Link>
          </Button>
        );
      }
    } catch (e) {
      return null;
    }
    return null;
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] max-h-screen bg-zinc-50 dark:bg-zinc-950">
      <div className="bg-card border-b py-4 px-6 flex items-center gap-3 shadow-sm z-10">
        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
          <Flame className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-serif font-bold text-lg leading-tight">FoodMind AI</h2>
          <p className="text-xs text-muted-foreground">Powered by Groq • Fast & Smart</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        <div className="max-w-3xl mx-auto w-full space-y-6">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex gap-3 max-w-[85%] md:max-w-[75%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                
                <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center mt-1 ${
                  msg.role === 'user' ? 'bg-zinc-800 text-white' : 'bg-primary text-primary-foreground'
                }`}>
                  {msg.role === 'user' ? <span className="text-xs font-medium">ME</span> : <Flame className="w-4 h-4" />}
                </div>

                <div className="flex flex-col gap-2">
                  <div className={`p-4 rounded-2xl ${
                    msg.role === 'user' 
                      ? 'bg-zinc-800 text-white rounded-tr-sm' 
                      : 'bg-card border shadow-sm rounded-tl-sm'
                  }`}>
                    <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                    {msg.action && parseAction(msg.action)}
                  </div>
                  
                  {msg.suggestions && msg.suggestions.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-1">
                      {msg.suggestions.map((suggestion, idx) => (
                        <Badge 
                          key={idx} 
                          variant="secondary" 
                          className="cursor-pointer hover:bg-secondary hover:text-secondary-foreground transition-colors px-3 py-1.5"
                          onClick={() => handleSend(suggestion)}
                        >
                          {suggestion}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {chatMutation.isPending && (
            <div className="flex justify-start">
              <div className="flex gap-3 max-w-[80%]">
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex-shrink-0 flex items-center justify-center mt-1">
                  <Flame className="w-4 h-4" />
                </div>
                <div className="bg-card border shadow-sm rounded-2xl rounded-tl-sm p-4 flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-primary/40 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 rounded-full bg-primary/80 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="bg-card border-t p-4 pb-safe z-10">
        <div className="max-w-3xl mx-auto relative">
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
            className="flex gap-2"
          >
            <Input 
              value={input} 
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about the food scene..." 
              className="h-14 rounded-full pl-6 pr-14 text-base bg-background shadow-inner"
              disabled={chatMutation.isPending}
            />
            <Button 
              type="submit" 
              size="icon" 
              className="absolute right-2 top-2 h-10 w-10 rounded-full"
              disabled={!input.trim() || chatMutation.isPending}
            >
              <Send className="w-4 h-4 ml-0.5" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
