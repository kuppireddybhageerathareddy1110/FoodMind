import { useState } from "react";
import { useSearch } from "wouter";
import { useSendChatMessage, useCreateBooking, useListTrucks, getListTrucksQueryKey } from "@workspace/api-client-react";
import { Sparkles, Send, CheckCircle, Calendar, Users, Phone, User, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

interface Message {
  role: string;
  content: string;
  suggestions?: string[];
}

export default function Book() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const defaultTruckId = params.get("truckId");

  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Welcome! I'm your AI booking concierge. I can help you find the perfect food truck and make a reservation. Tell me what kind of experience you're looking for, or I can suggest something based on your preferences.",
      suggestions: ["Find a truck for 4 people", "Something vegetarian-friendly", "Best rated trucks", "Open this weekend"],
    },
  ]);
  const [sessionId, setSessionId] = useState<string | undefined>();
  const [chatInput, setChatInput] = useState("");
  const [showForm, setShowForm] = useState(!!defaultTruckId);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    truckId: defaultTruckId ? parseInt(defaultTruckId) : 0,
    customerName: "",
    phone: "",
    partySize: "2",
    date: "",
    time: "",
    notes: "",
    dietaryNeeds: "",
  });

  const { data: trucks } = useListTrucks(undefined, { query: { queryKey: getListTrucksQueryKey() } });
  const sendMessage = useSendChatMessage();
  const createBooking = useCreateBooking();
  const { toast } = useToast();

  const handleSend = (msg?: string) => {
    const text = msg ?? chatInput.trim();
    if (!text) return;
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setChatInput("");

    sendMessage.mutate(
      { data: { message: text, sessionId, context: "booking page" } },
      {
        onSuccess: (res) => {
          setSessionId(res.sessionId);
          setMessages((prev) => [...prev, { role: "assistant", content: res.reply, suggestions: res.suggestions }]);
          if (res.action?.startsWith("navigate:/book")) {
            const url = new URL(res.action.replace("navigate:", "http://x"), "http://x");
            const tid = url.searchParams.get("truckId");
            if (tid) {
              setFormData((f) => ({ ...f, truckId: parseInt(tid) }));
              setShowForm(true);
            }
          }
        },
      }
    );
  };

  const handleBook = () => {
    if (!formData.customerName || !formData.phone || !formData.date || !formData.time || !formData.truckId) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }
    createBooking.mutate(
      {
        data: {
          truckId: formData.truckId,
          customerName: formData.customerName,
          phone: formData.phone,
          partySize: parseInt(formData.partySize),
          date: formData.date,
          time: formData.time,
          notes: formData.notes || undefined,
          dietaryNeeds: formData.dietaryNeeds || undefined,
        },
      },
      {
        onSuccess: () => {
          setBookingSuccess(true);
          toast({ title: "Reservation confirmed!" });
        },
        onError: () => toast({ title: "Failed to book", variant: "destructive" }),
      }
    );
  };

  const latestSuggestions = [...messages].reverse().find((m) => m.suggestions)?.suggestions ?? [];

  if (bookingSuccess) {
    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-20 text-center">
        <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-8 h-8 text-green-400" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Reservation Confirmed!</h1>
        <p className="text-muted-foreground mb-6">
          Your table is booked for {formData.partySize} at {trucks?.find(t => t.id === formData.truckId)?.name ?? "the truck"} on {formData.date} at {formData.time}.
        </p>
        <Button onClick={() => { setBookingSuccess(false); setShowForm(false); setMessages([messages[0]]); }} className="bg-primary hover:bg-primary/90">
          Make Another Booking
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">AI Booking Concierge</h1>
        <p className="text-muted-foreground">Chat with our AI to find the perfect truck and make a reservation</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Chat */}
        <div className="bg-card border border-card-border rounded-2xl overflow-hidden flex flex-col h-[600px]">
          <div className="flex items-center gap-3 px-5 py-4 border-b border-border bg-accent/30 shrink-0">
            <div className="w-9 h-9 bg-primary rounded-full flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-sm font-semibold">FoodMind AI Concierge</div>
              <div className="text-xs text-green-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" /> Online
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`} data-testid={`book-message-${i}`}>
                <div className={`max-w-[88%] ${msg.role === "user" ? "" : ""}`}>
                  <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground rounded-br-sm"
                      : "bg-accent text-foreground rounded-bl-sm"
                  }`}>
                    {msg.content}
                  </div>
                  {msg.role === "assistant" && msg.suggestions && msg.suggestions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {msg.suggestions.map((s) => (
                        <button
                          key={s}
                          onClick={() => handleSend(s)}
                          className="text-xs px-3 py-1.5 rounded-full bg-accent hover:bg-primary/20 hover:text-primary border border-border transition-colors"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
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

          <div className="p-4 border-t border-border shrink-0">
            <div className="flex gap-2">
              <Input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Tell me what you're looking for..."
                className="flex-1 bg-accent border-border text-sm"
                data-testid="input-book-chat"
              />
              <Button
                size="icon"
                onClick={() => handleSend()}
                disabled={!chatInput.trim() || sendMessage.isPending}
                className="bg-primary hover:bg-primary/90"
                data-testid="button-send-book"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
            {!showForm && (
              <Button
                variant="outline"
                size="sm"
                className="w-full mt-2 text-xs"
                onClick={() => setShowForm(true)}
                data-testid="button-show-form"
              >
                I know what I want — Show booking form
              </Button>
            )}
          </div>
        </div>

        {/* Booking Form */}
        {showForm ? (
          <div className="bg-card border border-card-border rounded-2xl p-6 space-y-4 h-fit">
            <h2 className="font-bold text-lg">Reservation Details</h2>

            <div>
              <Label className="text-xs text-muted-foreground mb-1.5 block">Select Truck *</Label>
              <Select value={String(formData.truckId)} onValueChange={(v) => setFormData((f) => ({ ...f, truckId: parseInt(v) }))}>
                <SelectTrigger className="bg-accent border-input" data-testid="select-truck">
                  <SelectValue placeholder="Choose a food truck" />
                </SelectTrigger>
                <SelectContent>
                  {(trucks ?? []).map((t) => (
                    <SelectItem key={t.id} value={String(t.id)}>{t.name} — {t.cuisine}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs text-muted-foreground mb-1.5 flex items-center gap-1"><User className="w-3 h-3" /> Name *</Label>
                <Input value={formData.customerName} onChange={(e) => setFormData(f => ({ ...f, customerName: e.target.value }))} placeholder="Full name" className="bg-accent border-input" data-testid="input-book-name" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground mb-1.5 flex items-center gap-1"><Phone className="w-3 h-3" /> Phone *</Label>
                <Input value={formData.phone} onChange={(e) => setFormData(f => ({ ...f, phone: e.target.value }))} placeholder="+1..." className="bg-accent border-input" data-testid="input-book-phone" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs text-muted-foreground mb-1.5 flex items-center gap-1"><Calendar className="w-3 h-3" /> Date *</Label>
                <Input type="date" value={formData.date} onChange={(e) => setFormData(f => ({ ...f, date: e.target.value }))} className="bg-accent border-input" data-testid="input-date" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground mb-1.5 flex items-center gap-1"><Users className="w-3 h-3" /> Party Size *</Label>
                <Select value={formData.partySize} onValueChange={(v) => setFormData(f => ({ ...f, partySize: v }))}>
                  <SelectTrigger className="bg-accent border-input" data-testid="select-party-size">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1,2,3,4,5,6,7,8,10,12,15,20].map(n => (
                      <SelectItem key={n} value={String(n)}>{n} {n === 1 ? "person" : "people"}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label className="text-xs text-muted-foreground mb-1.5 block">Preferred Time *</Label>
              <Select value={formData.time} onValueChange={(v) => setFormData(f => ({ ...f, time: v }))}>
                <SelectTrigger className="bg-accent border-input" data-testid="select-time">
                  <SelectValue placeholder="Select time" />
                </SelectTrigger>
                <SelectContent>
                  {["11:00 AM","11:30 AM","12:00 PM","12:30 PM","1:00 PM","1:30 PM","5:00 PM","5:30 PM","6:00 PM","6:30 PM","7:00 PM","7:30 PM","8:00 PM"].map(t => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs text-muted-foreground mb-1.5 flex items-center gap-1"><Utensils className="w-3 h-3" /> Dietary Needs</Label>
              <Input value={formData.dietaryNeeds} onChange={(e) => setFormData(f => ({ ...f, dietaryNeeds: e.target.value }))} placeholder="e.g. vegetarian, gluten-free, nut allergy" className="bg-accent border-input" data-testid="input-dietary" />
            </div>

            <div>
              <Label className="text-xs text-muted-foreground mb-1.5 block">Special Requests</Label>
              <Textarea value={formData.notes} onChange={(e) => setFormData(f => ({ ...f, notes: e.target.value }))} placeholder="Any special requests or notes..." className="bg-accent border-input text-sm" rows={2} data-testid="textarea-book-notes" />
            </div>

            <Button
              onClick={handleBook}
              disabled={createBooking.isPending}
              className="w-full bg-primary hover:bg-primary/90 font-semibold"
              data-testid="button-confirm-booking"
            >
              {createBooking.isPending ? "Confirming..." : "Confirm Reservation"}
            </Button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center bg-card/50 border border-dashed border-border rounded-2xl p-12 text-center h-[600px]">
            <Sparkles className="w-12 h-12 text-primary/40 mb-4" />
            <h3 className="font-semibold text-lg mb-2">Chat to get started</h3>
            <p className="text-muted-foreground text-sm max-w-xs">Tell our AI what you're looking for and it will help you find the perfect truck and time.</p>
          </div>
        )}
      </div>
    </div>
  );
}
