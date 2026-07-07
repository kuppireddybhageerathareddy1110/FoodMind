import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Minus, Plus, Trash2, ShoppingCart, ArrowLeft, CheckCircle } from "lucide-react";
import { useCreateOrder, getGetTruckQueryKey, useGetTruck } from "@workspace/api-client-react";
import { useCart } from "@/features/cart/cart-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, clearCart, totalPrice } = useCart();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [orderCode, setOrderCode] = useState<string | null>(null);

  const { data: truck } = useGetTruck(cart.truckId ?? 0, {
    query: { enabled: !!cart.truckId, queryKey: getGetTruckQueryKey(cart.truckId ?? 0) },
  });

  const createOrder = useCreateOrder();

  const handleCheckout = () => {
    if (!name.trim()) {
      toast({ title: "Name required", variant: "destructive" });
      return;
    }
    if (!cart.truckId || cart.items.length === 0) return;

    createOrder.mutate(
      {
        data: {
          truckId: cart.truckId,
          customerName: name,
          customerPhone: phone || undefined,
          items: cart.items.map((i) => ({
            menuItemId: i.menuItem.id,
            name: i.menuItem.name,
            price: i.menuItem.price,
            quantity: i.quantity,
          })),
          notes: notes || undefined,
        },
      },
      {
        onSuccess: (order) => {
          setOrderCode(order.orderCode);
          clearCart();
          toast({ title: "Order placed!", description: `Order code: ${order.orderCode}` });
        },
        onError: () => {
          toast({ title: "Failed to place order", variant: "destructive" });
        },
      }
    );
  };

  if (orderCode) {
    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-20 text-center">
        <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-8 h-8 text-green-400" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Order Confirmed!</h1>
        <p className="text-muted-foreground mb-6">Your order has been placed successfully.</p>
        <div className="bg-card border border-card-border rounded-xl p-6 mb-6">
          <p className="text-sm text-muted-foreground mb-1">Your order code</p>
          <p className="text-3xl font-black font-mono text-primary tracking-widest">{orderCode}</p>
          <p className="text-xs text-muted-foreground mt-2">Use this to track your order</p>
        </div>
        <div className="flex gap-3 justify-center">
          <Button variant="outline" onClick={() => setLocation(`/track?code=${orderCode}`)}>
            Track Order
          </Button>
          <Button onClick={() => setLocation("/discover")} className="bg-primary hover:bg-primary/90">
            Order More
          </Button>
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-20 text-center">
        <ShoppingCart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
        <p className="text-muted-foreground mb-6">Add some items from a food truck to get started.</p>
        <Link href="/discover">
          <Button className="bg-primary hover:bg-primary/90">Explore Trucks</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <Link href="/discover" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Discover
      </Link>
      <h1 className="text-3xl font-bold mb-8">Your Cart</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-3">
          {truck && (
            <p className="text-sm text-muted-foreground mb-4">
              Ordering from <span className="text-foreground font-semibold">{truck.name}</span>
            </p>
          )}
          {cart.items.map((cartItem) => (
            <div
              key={cartItem.menuItem.id}
              className="flex items-center gap-4 bg-card border border-card-border rounded-xl p-4"
              data-testid={`cart-item-${cartItem.menuItem.id}`}
            >
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-sm truncate">{cartItem.menuItem.name}</h4>
                <p className="text-xs text-muted-foreground mt-0.5">${cartItem.menuItem.price.toFixed(2)} each</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 bg-accent rounded-lg p-1">
                  <button
                    onClick={() => updateQuantity(cartItem.menuItem.id, cartItem.quantity - 1)}
                    className="w-6 h-6 flex items-center justify-center hover:text-primary"
                    data-testid={`button-decrease-cart-${cartItem.menuItem.id}`}
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-sm font-semibold w-5 text-center">{cartItem.quantity}</span>
                  <button
                    onClick={() => updateQuantity(cartItem.menuItem.id, cartItem.quantity + 1)}
                    className="w-6 h-6 flex items-center justify-center hover:text-primary"
                    data-testid={`button-increase-cart-${cartItem.menuItem.id}`}
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
                <span className="text-sm font-bold text-primary w-14 text-right">
                  ${(cartItem.menuItem.price * cartItem.quantity).toFixed(2)}
                </span>
                <button
                  onClick={() => removeFromCart(cartItem.menuItem.id)}
                  className="text-muted-foreground hover:text-destructive transition-colors p-1"
                  data-testid={`button-remove-${cartItem.menuItem.id}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Checkout */}
        <div className="bg-card border border-card-border rounded-xl p-5 h-fit space-y-4">
          <h2 className="font-bold text-lg">Order Summary</h2>

          <div className="space-y-2 py-3 border-t border-border">
            {cart.items.map((i) => (
              <div key={i.menuItem.id} className="flex justify-between text-sm">
                <span className="text-muted-foreground">{i.quantity}x {i.menuItem.name}</span>
                <span>${(i.menuItem.price * i.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="flex justify-between font-bold py-2 border-t border-border">
            <span>Total</span>
            <span className="text-primary">${totalPrice.toFixed(2)}</span>
          </div>

          <div className="space-y-3 pt-2">
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Your Name *</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className="bg-accent border-input" data-testid="input-customer-name" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Phone (optional)</Label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone number" className="bg-accent border-input" data-testid="input-phone" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Special Instructions</Label>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any special requests..." className="bg-accent border-input text-sm" rows={2} data-testid="textarea-notes" />
            </div>
          </div>

          <Button
            onClick={handleCheckout}
            disabled={createOrder.isPending || !name.trim()}
            className="w-full bg-primary hover:bg-primary/90 font-semibold"
            data-testid="button-place-order"
          >
            {createOrder.isPending ? "Placing..." : `Place Order — $${totalPrice.toFixed(2)}`}
          </Button>
        </div>
      </div>
    </div>
  );
}
