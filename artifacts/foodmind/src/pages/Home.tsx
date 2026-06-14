import { useGetPlatformStats, useGetFeaturedTrucks } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Search, MapPin, Star, ArrowRight, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  const { data: stats, isLoading: statsLoading } = useGetPlatformStats();
  const { data: featured, isLoading: featuredLoading } = useGetFeaturedTrucks();

  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative w-full overflow-hidden bg-zinc-950 text-white pt-24 pb-32">
        <div className="absolute inset-0 opacity-40 mix-blend-overlay pointer-events-none">
          {/* Abstract warm noise/gradient background */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/50 via-secondary/20 to-black"></div>
        </div>
        
        <div className="container relative z-10 px-4 mx-auto flex flex-col items-center text-center">
          <Badge variant="outline" className="border-primary/50 text-primary-foreground mb-6 backdrop-blur-sm bg-black/20 text-sm px-4 py-1">
            Discover Your Next Meal
          </Badge>
          <h1 className="text-5xl md:text-7xl font-serif font-bold tracking-tight mb-6 max-w-4xl text-balance">
            The streets are calling. <br/> <span className="text-primary italic">Answer them.</span>
          </h1>
          <p className="text-lg md:text-xl text-zinc-300 max-w-2xl mb-10 text-balance">
            Find the best food trucks, explore secret menus, and order ahead. Night-market energy, modern convenience.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 w-full max-w-xl">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
              <Input 
                className="w-full pl-12 h-14 bg-zinc-900/80 border-zinc-800 text-white placeholder:text-zinc-500 rounded-full focus-visible:ring-primary"
                placeholder="Search tacos, burgers, noodles..."
                data-testid="input-hero-search"
              />
            </div>
            <Button size="lg" className="h-14 rounded-full px-8 text-lg w-full sm:w-auto" data-testid="button-hero-search">
              Find Food
            </Button>
          </div>
        </div>
      </section>

      {/* Stats Banner */}
      <section className="border-y border-border bg-card">
        <div className="container mx-auto px-4 py-8">
          {statsLoading ? (
            <div className="flex gap-8 justify-center">
              <Skeleton className="h-16 w-32" />
              <Skeleton className="h-16 w-32" />
              <Skeleton className="h-16 w-32" />
            </div>
          ) : stats ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-border">
              <div className="flex flex-col items-center">
                <span className="text-3xl font-serif font-bold text-foreground">{stats.totalTrucks}</span>
                <span className="text-sm text-muted-foreground uppercase tracking-wider mt-1">Trucks</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-3xl font-serif font-bold text-primary">{stats.openTrucks}</span>
                <span className="text-sm text-muted-foreground uppercase tracking-wider mt-1">Open Now</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-3xl font-serif font-bold text-foreground">{stats.totalMenuItems}</span>
                <span className="text-sm text-muted-foreground uppercase tracking-wider mt-1">Menu Items</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-3xl font-serif font-bold text-foreground">{stats.totalOrders.toLocaleString()}</span>
                <span className="text-sm text-muted-foreground uppercase tracking-wider mt-1">Orders Served</span>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* Featured Section */}
      <section className="py-24 container mx-auto px-4">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-4xl font-serif font-bold mb-4">Trending Now</h2>
            <p className="text-muted-foreground text-lg">The lines are long, but the food is worth it.</p>
          </div>
          <Link href="/trucks" className="hidden md:flex items-center gap-2 text-primary font-medium hover:underline" data-testid="link-view-all-trucks">
            View All Trucks <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {featuredLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map(i => (
              <Skeleton key={i} className="h-96 w-full rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featured?.map(truck => (
              <Link key={truck.id} href={`/trucks/${truck.id}`} className="group block" data-testid={`link-truck-${truck.id}`}>
                <Card className="overflow-hidden h-full border-border/50 hover:border-primary/50 transition-colors shadow-sm hover:shadow-md">
                  <div className="aspect-[4/3] relative bg-muted overflow-hidden">
                    {truck.imageUrl ? (
                      <img src={truck.imageUrl} alt={truck.name} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-zinc-100 dark:bg-zinc-800">
                        <Utensils className="w-12 h-12 text-zinc-300 dark:text-zinc-600" />
                      </div>
                    )}
                    {truck.isOpen && (
                      <Badge className="absolute top-4 right-4 bg-green-500 hover:bg-green-600">Open Now</Badge>
                    )}
                  </div>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-xl font-bold font-serif group-hover:text-primary transition-colors">{truck.name}</h3>
                      <div className="flex items-center gap-1 bg-secondary/20 text-secondary-foreground px-2 py-1 rounded text-sm font-medium">
                        <Star className="w-3.5 h-3.5 fill-current text-secondary" />
                        <span>{truck.rating?.toFixed(1) || 'N/A'}</span>
                      </div>
                    </div>
                    <p className="text-muted-foreground text-sm mb-4 line-clamp-2">{truck.description}</p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="w-4 h-4" />
                      <span className="truncate">{truck.location}</span>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Badge variant="secondary" className="font-normal">{truck.cuisine}</Badge>
                      {truck.tags?.slice(0, 2).map(tag => (
                        <Badge key={tag} variant="outline" className="font-normal">{tag}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
