import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useGetTruck, useGetTruckMenu, useCreateOrder, useCreateBooking, getGetTruckQueryKey, getGetTruckMenuQueryKey } from "@workspace/api-client-react";
import { Star, MapPin, Clock, Info, Plus, Minus, ShoppingBag, Calendar as CalendarIcon, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function TruckDetail() {
  const { id } = useParams();
  const truckId = Number(id);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: truck, isLoading: truckLoading } = useGetTruck(truckId, {
    query: { enabled: !!truckId, queryKey: getGetTruckQueryKey(truckId) }
  });

  const { data: menu, isLoading: menuLoading } = useGetTruckMenu(truckId, {
    query: { enabled: !!truckId, queryKey: getGetTruckMenuQueryKey(truckId) }
  });

  const createOrder = useCreateOrder();
  const createBooking = useCreateBooking();

  const [cart, setCart] = useState<{ menuItemId: number; name: string; price: number; quantity: number }[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [orderNotes, setOrderNotes] = useState("");

  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [partySize, setPartySize] = useState("2");
  const [bookingNotes, setBookingNotes] = useState("");

  const addToCart = (item: any) => {
    setCart(prev => {
      const existing = prev.find(i => i.menuItemId === item.id);
      if (existing) {
        return prev.map(i => i.menuItemId === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { menuItemId: item.id, name: item.name, price: item.price, quantity: 1 }];
    });
    toast({ title: "Added to cart", description: `${item.name} added to your order.` });
  };

  const removeFromCart = (itemId: number) => {
    setCart(prev => {
      const existing = prev.find(i => i.menuItemId === itemId);
      if (existing && existing.quantity > 1) {
        return prev.map(i => i.menuItemId === itemId ? { ...i, quantity: i.quantity - 1 } : i);
      }
      return prev.filter(i => i.menuItemId !== itemId);
    });
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleOrderSubmit = () => {
    if (!customerName) {
      toast({ title: "Name required", description: "Please enter your name for the order.", variant: "destructive" });
      return;
    }
    if (cart.length === 0) {
      toast({ title: "Cart empty", description: "Please add items to your cart first.", variant: "destructive" });
      return;
    }

    createOrder.mutate(
      {
        data: {
          truckId,
          customerName,
          customerPhone: customerPhone || undefined,
          notes: orderNotes || undefined,
          items: cart
        }
      },
      {
        onSuccess: (data) => {
          toast({ title: "Order placed successfully!" });
          setLocation(`/order/${data.orderCode}`);
        },
        onError: () => {
          toast({ title: "Failed to place order", variant: "destructive" });
        }
      }
    );
  };

  const handleBookingSubmit = () => {
    if (!customerName || !customerPhone || !bookingDate || !bookingTime) {
      toast({ title: "Missing fields", description: "Please fill in all required booking fields.", variant: "destructive" });
      return;
    }

    createBooking.mutate(
      {
        data: {
          truckId,
          customerName,
          phone: customerPhone,
          partySize: Number(partySize),
          date: bookingDate,
          time: bookingTime,
          notes: bookingNotes || undefined
        }
      },
      {
        onSuccess: () => {
          toast({ title: "Booking requested", description: "The food truck will review your booking shortly." });
          setBookingDate("");
          setBookingTime("");
          setPartySize("2");
          setBookingNotes("");
        },
        onError: () => {
          toast({ title: "Failed to request booking", variant: "destructive" });
        }
      }
    );
  };

  if (truckLoading) {
    return <div className="container mx-auto px-4 py-8"><Skeleton className="w-full h-96 rounded-xl" /></div>;
  }

  if (!truck) {
    return <div className="container mx-auto px-4 py-20 text-center">Truck not found</div>;
  }

  // Group menu items by category
  const categories = menu ? Array.from(new Set(menu.map(item => item.category))) : [];

  return (
    <div className="min-h-screen bg-background">
      {/* Truck Header */}
      <div className="relative h-64 md:h-96 w-full">
        {truck.imageUrl ? (
          <img src={truck.imageUrl} alt={truck.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-zinc-800" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        <div className="absolute bottom-0 left-0 w-full p-6 text-white">
          <div className="container mx-auto flex flex-col md:flex-row justify-between items-end gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Badge className={truck.isOpen ? "bg-green-500 hover:bg-green-600" : "bg-zinc-500"}>
                  {truck.isOpen ? "Open Now" : "Closed"}
                </Badge>
                <Badge variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-none">
                  {truck.cuisine}
                </Badge>
              </div>
              <h1 className="text-4xl md:text-5xl font-serif font-bold tracking-tight mb-2">{truck.name}</h1>
              <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-300">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-primary text-primary" />
                  <span className="font-medium text-white">{truck.rating?.toFixed(1) || 'New'}</span>
                  <span>({truck.reviewCount || 0} reviews)</span>
                </div>
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  <span>{truck.location}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <p className="text-lg text-muted-foreground leading-relaxed">{truck.description}</p>
            
            <Tabs defaultValue="menu" className="w-full">
              <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent mb-6">
                <TabsTrigger value="menu" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3 font-medium">Menu</TabsTrigger>
                <TabsTrigger value="about" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3 font-medium">About</TabsTrigger>
                <TabsTrigger value="book" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3 font-medium">Book a Spot</TabsTrigger>
              </TabsList>
              
              <TabsContent value="menu" className="space-y-8">
                {menuLoading ? (
                  <div className="space-y-4">{[1,2,3].map(i => <Skeleton key={i} className="h-32 w-full" />)}</div>
                ) : menu && menu.length > 0 ? (
                  categories.map(category => (
                    <div key={category}>
                      <h3 className="text-2xl font-serif font-bold mb-4">{category}</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {menu.filter(i => i.category === category).map(item => (
                          <Card key={item.id} className="overflow-hidden border-border/50 hover:border-primary/30 transition-colors flex flex-col">
                            <CardContent className="p-0 flex flex-col h-full">
                              {item.imageUrl && (
                                <div className="h-32 w-full overflow-hidden bg-muted">
                                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                                </div>
                              )}
                              <div className="p-4 flex-1 flex flex-col">
                                <div className="flex justify-between items-start mb-2">
                                  <h4 className="font-bold text-lg">{item.name}</h4>
                                  <span className="font-medium text-primary">${item.price.toFixed(2)}</span>
                                </div>
                                <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">{item.description}</p>
                                <div className="flex items-center justify-between mt-auto pt-2">
                                  <div className="flex gap-2">
                                    {item.isPopular && <Badge variant="secondary" className="text-xs bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">Popular</Badge>}
                                    {item.isSpicy && <Badge variant="destructive" className="text-xs">Spicy</Badge>}
                                  </div>
                                  <Button size="sm" variant="outline" onClick={() => addToCart(item)} data-testid={`btn-add-${item.id}`}>
                                    <Plus className="w-4 h-4 mr-1" /> Add
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground">No menu items available right now.</p>
                )}
              </TabsContent>

              <TabsContent value="about" className="space-y-6">
                <Card>
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-start gap-3 text-muted-foreground">
                      <MapPin className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <p className="font-medium text-foreground">Location</p>
                        <p>{truck.location}</p>
                      </div>
                    </div>
                    <Separator />
                    <div className="flex items-start gap-3 text-muted-foreground">
                      <Clock className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <p className="font-medium text-foreground">Hours</p>
                        <p>{truck.isOpen ? 'Currently Open' : 'Currently Closed'}</p>
                      </div>
                    </div>
                    <Separator />
                    <div className="flex items-start gap-3 text-muted-foreground">
                      <Info className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <p className="font-medium text-foreground">Tags</p>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {truck.tags?.map(tag => (
                            <Badge key={tag} variant="outline">{tag}</Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="book">
                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-xl font-bold mb-6">Request a Booking</h3>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Name</Label>
                          <Input value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="John Doe" />
                        </div>
                        <div className="space-y-2">
                          <Label>Phone</Label>
                          <Input value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} placeholder="(555) 123-4567" />
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label>Date</Label>
                          <Input type="date" value={bookingDate} onChange={e => setBookingDate(e.target.value)} />
                        </div>
                        <div className="space-y-2">
                          <Label>Time</Label>
                          <Input type="time" value={bookingTime} onChange={e => setBookingTime(e.target.value)} />
                        </div>
                        <div className="space-y-2">
                          <Label>Party Size</Label>
                          <Input type="number" min="1" value={partySize} onChange={e => setPartySize(e.target.value)} />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Special Requests / Notes</Label>
                        <Textarea value={bookingNotes} onChange={e => setBookingNotes(e.target.value)} placeholder="Any dietary requirements or special occasions?" />
                      </div>
                      <Button 
                        className="w-full" 
                        size="lg" 
                        onClick={handleBookingSubmit}
                        disabled={createBooking.isPending}
                        data-testid="btn-submit-booking"
                      >
                        {createBooking.isPending ? "Submitting..." : "Request Booking"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar / Cart */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <Card className="border-primary/20 shadow-md">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-6">
                    <ShoppingBag className="w-5 h-5 text-primary" />
                    <h3 className="text-xl font-bold">Your Order</h3>
                  </div>

                  {cart.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground border-2 border-dashed border-border rounded-lg">
                      <p>Your cart is empty.</p>
                      <p className="text-sm mt-1">Add items from the menu.</p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <div className="space-y-4 max-h-[400px] overflow-auto pr-2">
                        {cart.map(item => (
                          <div key={item.menuItemId} className="flex justify-between items-start">
                            <div>
                              <p className="font-medium">{item.name}</p>
                              <p className="text-muted-foreground text-sm">${item.price.toFixed(2)}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => removeFromCart(item.menuItemId)}>
                                <Minus className="w-3 h-3" />
                              </Button>
                              <span className="w-4 text-center text-sm">{item.quantity}</span>
                              <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => addToCart({ id: item.menuItemId, name: item.name, price: item.price })}>
                                <Plus className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      <Separator />
                      
                      <div className="flex justify-between items-center font-bold text-lg">
                        <span>Total</span>
                        <span className="text-primary">${cartTotal.toFixed(2)}</span>
                      </div>

                      <div className="space-y-4 pt-4">
                        <div className="space-y-2">
                          <Label>Name for order</Label>
                          <Input value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="e.g. Alex" />
                        </div>
                        <div className="space-y-2">
                          <Label>Phone (optional, for SMS updates)</Label>
                          <Input value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} placeholder="e.g. 555-1234" />
                        </div>
                        <div className="space-y-2">
                          <Label>Order Notes</Label>
                          <Textarea value={orderNotes} onChange={e => setOrderNotes(e.target.value)} placeholder="No onions, extra sauce..." className="resize-none" rows={2} />
                        </div>
                        <Button 
                          className="w-full h-12 text-lg" 
                          onClick={handleOrderSubmit}
                          disabled={createOrder.isPending || cart.length === 0 || !customerName}
                          data-testid="btn-checkout"
                        >
                          {createOrder.isPending ? "Processing..." : "Place Order"}
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
