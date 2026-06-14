import { useState } from "react";
import { useListTrucks } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Search, MapPin, Star, Filter, Grid, List as ListIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export default function Trucks() {
  const [search, setSearch] = useState("");
  const [cuisine, setCuisine] = useState<string>("all");
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<"grid" | "list">("grid");

  const { data: trucks, isLoading } = useListTrucks({
    search: search || undefined,
    cuisine: cuisine !== "all" ? cuisine : undefined,
    isOpen: isOpen || undefined,
  });

  const cuisines = ["all", "Mexican", "Asian", "American", "Mediterranean", "Dessert", "Fusion"];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-4xl font-serif font-bold tracking-tight mb-2">Explore Trucks</h1>
          <p className="text-muted-foreground">Find the perfect spot for your next street food adventure.</p>
        </div>
        <div className="flex items-center gap-4">
          <ToggleGroup type="single" value={view} onValueChange={(v) => v && setView(v as "grid" | "list")}>
            <ToggleGroupItem value="grid" aria-label="Grid view" data-testid="toggle-view-grid">
              <Grid className="w-4 h-4" />
            </ToggleGroupItem>
            <ToggleGroupItem value="list" aria-label="List view" data-testid="toggle-view-list">
              <ListIcon className="w-4 h-4" />
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>

      <Card className="mb-8 border-primary/20 bg-primary/5">
        <CardContent className="p-4 flex flex-col md:flex-row gap-4 items-end md:items-center">
          <div className="flex-1 w-full relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              className="pl-9 bg-background" 
              placeholder="Search trucks, dishes..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              data-testid="input-search-trucks"
            />
          </div>
          <div className="w-full md:w-48">
            <Select value={cuisine} onValueChange={setCuisine}>
              <SelectTrigger className="bg-background" data-testid="select-cuisine">
                <SelectValue placeholder="Cuisine" />
              </SelectTrigger>
              <SelectContent>
                {cuisines.map(c => (
                  <SelectItem key={c} value={c}>
                    {c === "all" ? "All Cuisines" : c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2 bg-background px-4 h-10 rounded-md border border-input w-full md:w-auto">
            <Switch 
              id="open-now" 
              checked={isOpen} 
              onCheckedChange={setIsOpen}
              data-testid="switch-open-now"
            />
            <Label htmlFor="open-now" className="cursor-pointer">Open Now</Label>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className={view === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" : "flex flex-col gap-4"}>
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Skeleton key={i} className={view === "grid" ? "h-[400px] w-full" : "h-[200px] w-full"} />
          ))}
        </div>
      ) : trucks && trucks.length > 0 ? (
        <div className={view === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" : "flex flex-col gap-6"}>
          {trucks.map(truck => (
            <Link key={truck.id} href={`/trucks/${truck.id}`} data-testid={`link-truck-${truck.id}`}>
              <Card className={`group overflow-hidden border-border/50 hover:border-primary/50 transition-colors shadow-sm hover:shadow-md h-full ${view === "list" ? "flex flex-col sm:flex-row" : "flex flex-col"}`}>
                <div className={`relative bg-muted overflow-hidden ${view === "list" ? "w-full sm:w-1/3 aspect-[4/3] sm:aspect-auto" : "w-full aspect-[4/3]"}`}>
                  {truck.imageUrl ? (
                    <img src={truck.imageUrl} alt={truck.name} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full bg-zinc-200 dark:bg-zinc-800" />
                  )}
                  {truck.isOpen && (
                    <Badge className="absolute top-4 right-4 bg-green-500 hover:bg-green-600 shadow-sm">Open Now</Badge>
                  )}
                </div>
                <CardContent className={`p-6 flex flex-col flex-1 ${view === "list" ? "sm:w-2/3" : ""}`}>
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold font-serif group-hover:text-primary transition-colors">{truck.name}</h3>
                    <div className="flex items-center gap-1 bg-secondary/20 text-secondary-foreground px-2 py-1 rounded text-sm font-medium">
                      <Star className="w-3.5 h-3.5 fill-current text-secondary" />
                      <span>{truck.rating?.toFixed(1) || 'New'}</span>
                      {truck.reviewCount ? <span className="text-xs text-muted-foreground ml-1">({truck.reviewCount})</span> : null}
                    </div>
                  </div>
                  <p className="text-muted-foreground text-sm mb-4 line-clamp-2 flex-1">{truck.description}</p>
                  
                  <div className="mt-auto">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                      <MapPin className="w-4 h-4 text-primary/70" />
                      <span className="truncate">{truck.location}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="secondary" className="font-normal">{truck.cuisine}</Badge>
                        {truck.priceRange && (
                          <span className="text-sm font-medium text-muted-foreground ml-1">{truck.priceRange}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-muted/30 rounded-xl border border-dashed">
          <Filter className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-xl font-medium mb-2">No trucks found</h3>
          <p className="text-muted-foreground max-w-md mx-auto">Try adjusting your filters or search term to find what you're looking for.</p>
          <Button 
            variant="outline" 
            className="mt-6" 
            onClick={() => { setSearch(""); setCuisine("all"); setIsOpen(false); }}
          >
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  );
}
