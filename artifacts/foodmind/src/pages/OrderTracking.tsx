import { useParams, Link } from "wouter";
import { useTrackOrder, getTrackOrderQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Clock, CheckCircle2, ChefHat, UtensilsCrossed, PackageOpen, ArrowLeft, RefreshCw } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export default function OrderTracking() {
  const { code } = useParams();
  
  const { data: order, isLoading, refetch } = useTrackOrder(code || "", {
    query: { 
      enabled: !!code, 
      queryKey: getTrackOrderQueryKey(code || ""),
      refetchInterval: 10000 // Poll every 10s
    }
  });

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-2xl">
        <Skeleton className="h-8 w-64 mb-8 mx-auto" />
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Order Not Found</h2>
        <p className="text-muted-foreground mb-8">We couldn't find an order with code: {code}</p>
        <Button asChild><Link href="/">Return Home</Link></Button>
      </div>
    );
  }

  const steps = [
    { id: 'pending', label: 'Order Received', icon: Clock },
    { id: 'confirmed', label: 'Confirmed', icon: CheckCircle2 },
    { id: 'preparing', label: 'Preparing', icon: ChefHat },
    { id: 'ready', label: 'Ready for Pickup', icon: PackageOpen },
    { id: 'completed', label: 'Completed', icon: UtensilsCrossed },
  ];

  const currentStepIndex = steps.findIndex(s => s.id === order.status);
  const isCancelled = order.status === 'cancelled';

  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl">
      <div className="flex items-center justify-between mb-8">
        <Button variant="ghost" size="sm" asChild className="-ml-4">
          <Link href="/"><ArrowLeft className="w-4 h-4 mr-2" /> Back</Link>
        </Button>
        <h1 className="text-2xl font-serif font-bold">Order Tracking</h1>
        <Button variant="outline" size="sm" onClick={() => refetch()} data-testid="btn-refresh">
          <RefreshCw className="w-4 h-4 mr-2" /> Refresh
        </Button>
      </div>

      <Card className="border-primary/20 shadow-lg overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-secondary"></div>
        <CardHeader className="text-center pb-2 pt-8">
          <Badge variant="outline" className="mx-auto mb-4 px-3 py-1 font-mono text-base border-primary/50 text-primary">
            #{order.orderCode}
          </Badge>
          <CardTitle className="text-3xl font-serif">{order.truckName}</CardTitle>
          <p className="text-muted-foreground mt-2">For {order.customerName}</p>
        </CardHeader>

        <CardContent className="p-6 md:p-8">
          {/* Status Tracker */}
          <div className="my-10 relative">
            {isCancelled ? (
              <div className="text-center py-6 bg-destructive/10 text-destructive rounded-lg border border-destructive/20">
                <h3 className="font-bold text-xl mb-2">Order Cancelled</h3>
                <p>We're sorry, this order has been cancelled.</p>
              </div>
            ) : (
              <div className="relative">
                {/* Connecting Line */}
                <div className="absolute top-6 left-6 right-6 h-1 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary transition-all duration-500 ease-in-out" 
                    style={{ width: `${(Math.max(0, currentStepIndex) / (steps.length - 1)) * 100}%` }}
                  />
                </div>
                
                <div className="flex justify-between relative z-10">
                  {steps.map((step, idx) => {
                    const isCompleted = idx <= currentStepIndex;
                    const isCurrent = idx === currentStepIndex;
                    const Icon = step.icon;
                    
                    return (
                      <div key={step.id} className="flex flex-col items-center gap-3 w-16">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center border-4 transition-colors ${
                          isCurrent ? "bg-primary border-primary/30 text-primary-foreground shadow-[0_0_15px_rgba(255,100,50,0.5)]" :
                          isCompleted ? "bg-primary border-primary text-primary-foreground" : "bg-card border-muted text-muted-foreground"
                        }`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className={`text-xs font-medium text-center ${isCurrent ? "text-primary font-bold" : isCompleted ? "text-foreground" : "text-muted-foreground"}`}>
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            
            {!isCancelled && order.estimatedMinutes && (order.status === 'preparing' || order.status === 'confirmed') && (
              <div className="mt-8 text-center p-4 bg-secondary/10 rounded-lg border border-secondary/20">
                <p className="text-sm font-medium text-secondary-foreground mb-1">Estimated Ready Time</p>
                <p className="text-2xl font-bold font-serif text-secondary">{order.estimatedMinutes} minutes</p>
              </div>
            )}
          </div>

          <Separator className="my-6" />

          {/* Order Details */}
          <div>
            <h3 className="font-bold mb-4">Order Details</h3>
            <div className="space-y-3 mb-6">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                  <div className="flex items-start gap-3">
                    <span className="font-medium bg-muted w-6 h-6 flex items-center justify-center rounded text-xs">{item.quantity}</span>
                    <span className="mt-0.5">{item.name}</span>
                  </div>
                  <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            
            {order.notes && (
              <div className="mb-6 p-3 bg-muted/50 rounded text-sm italic border-l-2 border-primary">
                "{order.notes}"
              </div>
            )}
            
            <Separator className="my-4" />
            
            <div className="flex justify-between items-center font-bold text-lg">
              <span>Total</span>
              <span className="text-primary">${order.total.toFixed(2)}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
