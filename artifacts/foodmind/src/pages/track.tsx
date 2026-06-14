import { useState, useEffect } from "react";
import { useSearch } from "wouter";
import { useTrackOrder, getTrackOrderQueryKey } from "@workspace/api-client-react";
import { Search, Package, Clock, ChefHat, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const statusSteps = ["pending", "confirmed", "preparing", "ready", "completed"];

const statusIcons: Record<string, React.ReactNode> = {
  pending: <Clock className="w-5 h-5" />,
  confirmed: <CheckCircle className="w-5 h-5" />,
  preparing: <ChefHat className="w-5 h-5" />,
  ready: <Package className="w-5 h-5" />,
  completed: <CheckCircle className="w-5 h-5" />,
  cancelled: <XCircle className="w-5 h-5" />,
};

const statusLabels: Record<string, string> = {
  pending: "Order Received",
  confirmed: "Order Confirmed",
  preparing: "Being Prepared",
  ready: "Ready for Pickup",
  completed: "Completed",
  cancelled: "Cancelled",
};

export default function Track() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const [code, setCode] = useState(params.get("code") ?? "");
  const [submittedCode, setSubmittedCode] = useState(params.get("code") ?? "");

  const { data: order, isLoading, error } = useTrackOrder(submittedCode, {
    query: {
      enabled: !!submittedCode,
      queryKey: getTrackOrderQueryKey(submittedCode),
      refetchInterval: submittedCode ? 10000 : false,
    },
  });

  const currentStep = order ? statusSteps.indexOf(order.status) : -1;
  const isCancelled = order?.status === "cancelled";

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold mb-2">Track Your Order</h1>
        <p className="text-muted-foreground">Enter your order code to see real-time status</p>
      </div>

      {/* Code input */}
      <div className="bg-card border border-card-border rounded-xl p-5 mb-8">
        <div className="flex gap-3">
          <Input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === "Enter" && setSubmittedCode(code)}
            placeholder="Enter order code (e.g. FM-ABC123)"
            className="flex-1 bg-accent border-input font-mono text-sm"
            data-testid="input-order-code"
          />
          <Button
            onClick={() => setSubmittedCode(code)}
            disabled={!code.trim()}
            className="bg-primary hover:bg-primary/90 gap-2 shrink-0"
            data-testid="button-track"
          >
            <Search className="w-4 h-4" /> Track
          </Button>
        </div>
      </div>

      {isLoading && submittedCode && (
        <div className="space-y-4">
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </div>
      )}

      {error && !isLoading && (
        <div className="bg-card border border-destructive/30 rounded-xl p-6 text-center">
          <AlertCircle className="w-10 h-10 text-destructive mx-auto mb-3" />
          <h3 className="font-semibold mb-1">Order not found</h3>
          <p className="text-sm text-muted-foreground">Check your order code and try again.</p>
        </div>
      )}

      {order && !isLoading && (
        <div className="space-y-5">
          {/* Order info */}
          <div className="bg-card border border-card-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">Order from</p>
                <h2 className="font-bold">{order.truckName}</h2>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground mb-0.5">Order Code</p>
                <p className="font-mono font-bold text-primary">{order.orderCode}</p>
              </div>
            </div>
            <div className="flex items-center justify-between text-sm text-muted-foreground pt-3 border-t border-border">
              <span>Customer: {order.customerName}</span>
              <span>Total: <span className="text-foreground font-semibold">${order.total.toFixed(2)}</span></span>
            </div>
            {order.estimatedMinutes != null && !["completed", "cancelled"].includes(order.status) && (
              <div className="mt-3 flex items-center gap-2 text-sm text-secondary">
                <Clock className="w-4 h-4" />
                <span>Estimated wait: ~{order.estimatedMinutes} minutes</span>
              </div>
            )}
          </div>

          {/* Status timeline */}
          {!isCancelled ? (
            <div className="bg-card border border-card-border rounded-xl p-5">
              <h3 className="font-semibold mb-5">Order Status</h3>
              <div className="space-y-4">
                {statusSteps.map((step, i) => {
                  const isComplete = i <= currentStep;
                  const isActive = i === currentStep;
                  return (
                    <div key={step} className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        isActive ? "bg-primary text-primary-foreground shadow-md shadow-primary/30" :
                        isComplete ? "bg-green-500/20 text-green-400" :
                        "bg-accent text-muted-foreground"
                      }`}>
                        {statusIcons[step]}
                      </div>
                      <div className="flex-1">
                        <p className={`text-sm font-medium ${isActive ? "text-primary" : isComplete ? "text-foreground" : "text-muted-foreground"}`}>
                          {statusLabels[step]}
                        </p>
                        {isActive && <p className="text-xs text-muted-foreground">In progress...</p>}
                      </div>
                      {isComplete && i < currentStep && <CheckCircle className="w-4 h-4 text-green-400 shrink-0" />}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="bg-card border border-destructive/30 rounded-xl p-6 text-center">
              <XCircle className="w-10 h-10 text-destructive mx-auto mb-2" />
              <p className="font-semibold">Order Cancelled</p>
            </div>
          )}

          {/* Items */}
          <div className="bg-card border border-card-border rounded-xl p-5">
            <h3 className="font-semibold mb-3">Items Ordered</h3>
            <div className="space-y-2">
              {(order.items as Array<{ name: string; price: number; quantity: number }>).map((item, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{item.quantity}x {item.name}</span>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              <div className="flex justify-between font-bold pt-2 border-t border-border">
                <span>Total</span>
                <span className="text-primary">${order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
