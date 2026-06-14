import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useGetFeaturedTrucks, useGetPlatformStats, useSendChatMessage } from "@workspace/api-client-react";
import { Flame, ArrowRight, Sparkles, ChevronRight, Send, TrendingUp, Users, ShoppingBag, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import TruckCard from "@/components/truck-card";

export default function Home() {
  const [, setLocation] = useLocation();
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<Array<{ role: string; content: string }>>([
    { role: "assistant", content: "Welcome to FoodMind! I'm your AI food concierge. Ask me to find trucks, search menus, or make a reservation. What are you craving?" }
  ]);
  const [sessionId, setSessionId] = useState<string | undefined>();
  const [suggestions, setSuggestions] = useState(["Show open trucks", "Find vegan options", "Make a booking", "Surprise me"]);

  const { data: featuredTrucks, isLoading: trucksLoading } = useGetFeaturedTrucks();
  const { data: stats, isLoading: statsLoading } = useGetPlatformStats();
  const sendMessage = useSendChatMessage();

  const handleSend = (msg?: string) => {
    const text = msg ?? chatInput.trim();
    if (!text) return;
    setChatMessages((prev) => [...prev, { role: "user", content: text }]);
    setChatInput("");
    sendMessage.mutate(
      { data: { message: text, sessionId } },
      {
        onSuccess: (res) => {
          setSessionId(res.sessionId);
          setChatMessages((prev) => [...prev, { role: "assistant", content: res.reply }]);
          if (res.suggestions) setSuggestions(res.suggestions);
          if (res.action?.startsWith("navigate:")) {
            const path = res.action.replace("navigate:", "");
            setTimeout(() => setLocation(path), 1500);
          }
        },
      }
    );
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-background">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_hsl(12_90%_58%_/_0.15)_0%,_transparent_60%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_hsl(35_90%_55%_/_0.08)_0%,_transparent_50%)] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-12">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: copy */}
            <div>
              <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5 mb-6">
                <Sparkles className="w-3.5 h-3.5 text-primary" />
                <span className="text-xs font-semibold text-primary tracking-wide uppercase">AI-Powered Food Discovery</span>
              </div>
              <h1 className="text-5xl sm:text-6xl font-extrabold leading-none tracking-tight mb-6">
                Find your next
                <br />
                <span className="text-primary">food obsession</span>
              </h1>
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed max-w-lg">
                Semantic search, AI booking agent, real-time orders — all in one place.
                Built on RAG, LangGraph, and a genuine love for street food.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/discover">
                  <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold gap-2" data-testid="button-explore">
                    Explore Trucks <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/search">
                  <Button size="lg" variant="outline" className="font-semibold gap-2 border-border hover:border-primary/40">
                    <Flame className="w-4 h-4 text-primary" /> Search Menus
                  </Button>
                </Link>
              </div>

              {/* Stats row */}
              {!statsLoading && stats && (
                <div className="flex flex-wrap gap-6 mt-10 pt-8 border-t border-border">
                  <div data-testid="stat-trucks">
                    <div className="text-2xl font-black text-foreground">{stats.totalTrucks}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">Food Trucks</div>
                  </div>
                  <div data-testid="stat-open">
                    <div className="text-2xl font-black text-green-400">{stats.openTrucks}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">Open Now</div>
                  </div>
                  <div data-testid="stat-items">
                    <div className="text-2xl font-black text-secondary">{stats.totalMenuItems}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">Menu Items</div>
                  </div>
                  <div data-testid="stat-orders">
                    <div className="text-2xl font-black text-primary">{stats.totalOrders}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">Orders Placed</div>
                  </div>
                </div>
              )}
              {statsLoading && (
                <div className="flex gap-6 mt-10 pt-8 border-t border-border">
                  {[0,1,2,3].map(i => <Skeleton key={i} className="h-10 w-16" />)}
                </div>
              )}
            </div>

            {/* Right: AI Chat */}
            <div className="relative">
              <div className="bg-card border border-card-border rounded-2xl overflow-hidden shadow-2xl shadow-primary/10">
                {/* Chat header */}
                <div className="flex items-center gap-3 px-5 py-4 border-b border-border bg-accent/30">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center shadow-md">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold">FoodMind AI</div>
                    <div className="text-xs text-green-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
                      Online
                    </div>
                  </div>
                </div>

                {/* Messages */}
                <div className="h-64 overflow-y-auto p-4 space-y-3">
                  {chatMessages.map((msg, i) => (
                    <div
                      key={i}
                      className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                      data-testid={`chat-message-${i}`}
                    >
                      <div
                        className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                          msg.role === "user"
                            ? "bg-primary text-primary-foreground rounded-br-sm"
                            : "bg-accent text-foreground rounded-bl-sm"
                        }`}
                      >
                        {msg.content}
                      </div>
                    </div>
                  ))}
                  {sendMessage.isPending && (
                    <div className="flex justify-start">
                      <div className="bg-accent px-4 py-3 rounded-2xl rounded-bl-sm">
                        <div className="flex gap-1 items-center">
                          <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "0ms" }} />
                          <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "150ms" }} />
                          <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "300ms" }} />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Suggestions */}
                <div className="px-4 pb-2 flex flex-wrap gap-1.5">
                  {suggestions.slice(0, 4).map((s) => (
                    <button
                      key={s}
                      onClick={() => handleSend(s)}
                      className="text-xs px-3 py-1.5 rounded-full bg-accent hover:bg-primary/20 hover:text-primary border border-border transition-colors"
                      data-testid={`suggestion-${s.replace(/\s+/g, "-")}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>

                {/* Input */}
                <div className="p-4 border-t border-border">
                  <div className="flex gap-2">
                    <Input
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSend()}
                      placeholder="Ask about food, trucks, or bookings..."
                      className="flex-1 bg-accent border-border text-sm"
                      data-testid="input-chat"
                    />
                    <Button
                      size="icon"
                      onClick={() => handleSend()}
                      disabled={!chatInput.trim() || sendMessage.isPending}
                      className="bg-primary hover:bg-primary/90 shrink-0"
                      data-testid="button-send-chat"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured trucks */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold">Featured Trucks</h2>
            <p className="text-muted-foreground text-sm mt-1">Top-rated and open now</p>
          </div>
          <Link href="/discover">
            <Button variant="ghost" className="gap-1 text-primary hover:text-primary">
              See all <ChevronRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        {trucksLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[0,1,2].map(i => (
              <div key={i} className="bg-card border border-card-border rounded-xl overflow-hidden">
                <Skeleton className="h-44 w-full" />
                <div className="p-4 space-y-2">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {(featuredTrucks ?? []).slice(0, 6).map((truck) => (
              <TruckCard key={truck.id} truck={truck} />
            ))}
          </div>
        )}
      </section>

      {/* Features section */}
      <section className="border-t border-border bg-card/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <h2 className="text-2xl font-bold text-center mb-12">Built on real AI projects</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Sparkles className="w-6 h-6 text-primary" />,
                title: "RAG-Powered Search",
                desc: "Semantic menu search inspired by a real RAG pipeline — ask \"spicy vegetarian\" and get meaningful results across all menus.",
              },
              {
                icon: <ShoppingBag className="w-6 h-6 text-secondary" />,
                title: "Live Ordering",
                desc: "Full cart-to-order flow with real-time status tracking, unique order codes, and estimated wait times.",
              },
              {
                icon: <Users className="w-6 h-6 text-chart-4" />,
                title: "LangGraph Booking Agent",
                desc: "An AI concierge that gathers your preferences, recommends trucks, and manages the booking lifecycle via conversational state.",
              },
            ].map((f, i) => (
              <div key={i} className="bg-card border border-card-border rounded-xl p-6 hover:border-primary/30 transition-colors">
                <div className="w-12 h-12 bg-accent rounded-xl flex items-center justify-center mb-4">
                  {f.icon}
                </div>
                <h3 className="font-bold text-base mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
