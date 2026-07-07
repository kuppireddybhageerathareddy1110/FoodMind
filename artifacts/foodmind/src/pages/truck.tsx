import { useState } from "react";
import { useRoute, Link } from "wouter";
import { Star, MapPin, Tag, Clock, ShoppingCart, Plus, Minus, ArrowLeft, Flame, Leaf, Sparkles, Send } from "lucide-react";
import {
  useGetTruck, getGetTruckQueryKey,
  useGetTruckMenu, getGetTruckMenuQueryKey,
  useSendChatMessage,
  MenuItem,
} from "@workspace/api-client-react";
import { useCart } from "@/features/cart/cart-context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

const categoryOrder = ["Appetizers", "Mains", "Sides", "Desserts", "Drinks", "Specials"];

function MenuItemCard({ item, truckId }: { item: MenuItem; truckId: number }) {
  const { addToCart } = useCart();
  const { toast } = useToast();
  const [qty, setQty] = useState(1);

  const handleAdd = () => {
    addToCart(truckId, item, qty);
    toast({ title: `Added ${qty}x ${item.name}`, description: `$${(item.price * qty).toFixed(2)}` });
    setQty(1);
  };

  return (
    <div className="flex gap-4 p-4 bg-card border border-card-border rounded-xl hover:border-primary/30 transition-colors" data-testid={`card-menu-item-${item.id}`}>
      {item.imageUrl && (
        <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0">
          <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-semibold text-sm">{item.name}</h4>
              {item.isPopular && (
                <Badge className="text-xs px-1.5 py-0 bg-secondary/20 text-secondary border-0 h-4">Popular</Badge>
              )}
              {item.isSpicy && <Flame className="w-3.5 h-3.5 text-primary shrink-0" />}
              {item.dietary?.includes("vegan") && <Leaf className="w-3.5 h-3.5 text-green-400 shrink-0" />}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{item.description}</p>
            {item.dietary && item.dietary.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {item.dietary.map((d) => (
                  <span key={d} className="text-xs px-1.5 py-0.5 rounded bg-accent text-muted-foreground">{d}</span>
                ))}
              </div>
            )}
          </div>
          <span className="text-primary font-bold text-sm shrink-0">${item.price.toFixed(2)}</span>
        </div>
        <div className="flex items-center gap-2 mt-3">
          <div className="flex items-center gap-1.5 bg-accent rounded-lg p-1">
            <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-6 h-6 flex items-center justify-center hover:text-primary" data-testid={`button-decrease-${item.id}`}>
              <Minus className="w-3 h-3" />
            </button>
            <span className="text-sm font-semibold w-5 text-center">{qty}</span>
            <button onClick={() => setQty(qty + 1)} className="w-6 h-6 flex items-center justify-center hover:text-primary" data-testid={`button-increase-${item.id}`}>
              <Plus className="w-3 h-3" />
            </button>
          </div>
          <Button size="sm" onClick={handleAdd} className="bg-primary hover:bg-primary/90 text-xs h-8 gap-1.5" data-testid={`button-add-${item.id}`}>
            <ShoppingCart className="w-3 h-3" /> Add
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function TruckDetail() {
  const [, params] = useRoute("/trucks/:id");
  const truckId = parseInt(params?.id ?? "0", 10);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<Array<{ role: string; content: string }>>([]);
  const [sessionId, setSessionId] = useState<string | undefined>();

  const { data: truck, isLoading: truckLoading } = useGetTruck(truckId, {
    query: { enabled: !!truckId, queryKey: getGetTruckQueryKey(truckId) },
  });
  const { data: menuItems, isLoading: menuLoading } = useGetTruckMenu(truckId, {
    query: { enabled: !!truckId, queryKey: getGetTruckMenuQueryKey(truckId) },
  });
  const sendMessage = useSendChatMessage();
  const { totalItems } = useCart();

  const categories = menuItems
    ? [...new Set(menuItems.map((i) => i.category))].sort(
        (a, b) => (categoryOrder.indexOf(a) - categoryOrder.indexOf(b)) || a.localeCompare(b)
      )
    : [];

  const displayed = activeCategory ? menuItems?.filter((i) => i.category === activeCategory) : menuItems;

  const handleAsk = () => {
    const text = chatInput.trim();
    if (!text) return;
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setChatInput("");
    sendMessage.mutate(
      { data: { message: text, sessionId, context: truck ? `Viewing ${truck.name} (${truck.cuisine})` : undefined } },
      {
        onSuccess: (res) => {
          setSessionId(res.sessionId);
          setMessages((prev) => [...prev, { role: "assistant", content: res.reply }]);
        },
      }
    );
  };

  if (truckLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-4">
        <Skeleton className="h-72 w-full rounded-xl" />
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-full" />
      </div>
    );
  }

  if (!truck) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 text-center">
        <h2 className="text-2xl font-bold mb-2">Truck not found</h2>
        <Link href="/discover"><Button variant="outline">Back to Discover</Button></Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
      {/* Back */}
      <Link href="/discover" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Discover
      </Link>

      {/* Hero */}
      <div className="relative h-64 sm:h-80 rounded-2xl overflow-hidden mb-6 bg-gradient-to-br from-primary/40 to-secondary/20">
        {truck.imageUrl && (
          <img src={truck.imageUrl} alt={truck.name} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge className={`text-xs ${truck.isOpen ? "bg-green-500/90 border-0" : "bg-muted/90 border-0"} text-white`}>
                  {truck.isOpen ? "Open" : "Closed"}
                </Badge>
                <Badge className="text-xs bg-accent/80 text-foreground border-0">{truck.cuisine}</Badge>
                {truck.priceRange && <span className="text-xs text-muted-foreground font-mono">{truck.priceRange}</span>}
              </div>
              <h1 className="text-3xl font-extrabold text-white">{truck.name}</h1>
              <div className="flex items-center gap-4 mt-1.5">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-secondary fill-secondary" />
                  <span className="text-sm font-bold text-secondary">{truck.rating.toFixed(1)}</span>
                  {truck.reviewCount != null && <span className="text-xs text-muted-foreground">({truck.reviewCount} reviews)</span>}
                </div>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <MapPin className="w-3.5 h-3.5" />
                  <span className="text-xs">{truck.location}</span>
                </div>
              </div>
            </div>
            {totalItems > 0 && (
              <Link href="/cart">
                <Button className="bg-primary hover:bg-primary/90 gap-2 shrink-0" data-testid="button-view-cart">
                  <ShoppingCart className="w-4 h-4" /> Cart ({totalItems})
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>

      <p className="text-muted-foreground mb-6">{truck.description}</p>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Menu */}
        <div className="lg:col-span-2">
          <h2 className="text-xl font-bold mb-4">Menu</h2>

          {/* Category tabs */}
          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-5">
              <button
                onClick={() => setActiveCategory(null)}
                className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${!activeCategory ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary/40"}`}
                data-testid="filter-all-categories"
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${activeCategory === cat ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary/40"}`}
                  data-testid={`filter-category-${cat}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {menuLoading ? (
            <div className="space-y-3">
              {[0,1,2,3].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
            </div>
          ) : displayed && displayed.length > 0 ? (
            <div className="space-y-3">
              {displayed.map((item) => (
                <MenuItemCard key={item.id} item={item} truckId={truckId} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">No items in this category</div>
          )}
        </div>

        {/* AI Sidebar */}
        <div className="space-y-4">
          <div className="bg-card border border-card-border rounded-xl overflow-hidden">
            <div className="flex items-center gap-2 p-4 border-b border-border bg-accent/30">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold">Ask about this menu</span>
            </div>
            <div className="h-48 overflow-y-auto p-3 space-y-2">
              {messages.length === 0 ? (
                <p className="text-xs text-muted-foreground p-2">Ask me about ingredients, dietary options, or what's most popular at {truck.name}.</p>
              ) : (
                messages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[85%] px-3 py-2 rounded-xl text-xs ${msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-accent text-foreground"}`}>
                      {msg.content}
                    </div>
                  </div>
                ))
              )}
              {sendMessage.isPending && (
                <div className="flex justify-start">
                  <div className="bg-accent px-3 py-2 rounded-xl">
                    <div className="flex gap-1">
                      <span className="w-1 h-1 rounded-full bg-muted-foreground animate-bounce" />
                      <span className="w-1 h-1 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="w-1 h-1 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="p-3 border-t border-border">
              <div className="flex gap-2">
                <Input value={chatInput} onChange={(e) => setChatInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleAsk()} placeholder="Ask about the menu..." className="text-xs flex-1 bg-accent border-border" data-testid="input-menu-chat" />
                <Button size="icon" onClick={handleAsk} disabled={!chatInput.trim()} className="bg-primary hover:bg-primary/90 w-8 h-8 shrink-0" data-testid="button-menu-ask">
                  <Send className="w-3 h-3" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                {["What's vegan?", "Most popular?", "Gluten-free?"].map((q) => (
                  <button key={q} onClick={() => { setChatInput(q); }} className="text-xs px-2 py-1 rounded-full bg-accent hover:bg-primary/20 hover:text-primary border border-border transition-colors">
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Book / Order CTA */}
          <div className="bg-card border border-card-border rounded-xl p-4 space-y-2">
            <h3 className="font-semibold text-sm mb-1">Plan your visit</h3>
            <Link href={`/book?truckId=${truck.id}`}>
              <Button variant="outline" size="sm" className="w-full gap-2 text-xs justify-start hover:border-primary/40">
                <Clock className="w-3.5 h-3.5" /> Make a Reservation
              </Button>
            </Link>
            {totalItems > 0 && (
              <Link href="/cart">
                <Button size="sm" className="w-full gap-2 text-xs bg-primary hover:bg-primary/90 mt-2" data-testid="button-checkout">
                  <ShoppingCart className="w-3.5 h-3.5" /> Checkout ({totalItems} items)
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
