import { useState } from "react";
import { useSearchMenu } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Search, Flame, MapPin, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export default function Menu() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  // Debounce search to avoid spamming the API
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setDebouncedQuery(query);
  };

  const { data: results, isLoading } = useSearchMenu(
    { q: debouncedQuery },
    { query: { enabled: !!debouncedQuery } }
  );

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-serif font-bold tracking-tight mb-4">Semantic Menu Search</h1>
        <p className="text-lg text-muted-foreground">Looking for something specific? Search across all food truck menus.</p>
      </div>

      <form onSubmit={handleSearch} className="relative mb-12">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-muted-foreground" />
        <Input 
          className="w-full h-16 pl-14 pr-32 text-lg rounded-full shadow-sm bg-card border-2 border-primary/20 focus-visible:border-primary focus-visible:ring-primary/20"
          placeholder="e.g. 'spicy vegetarian noodles' or 'cheap tacos'"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          data-testid="input-menu-search"
        />
        <Button 
          type="submit" 
          className="absolute right-2 top-2 h-12 rounded-full px-6"
          data-testid="btn-menu-search"
        >
          Search
        </Button>
      </form>

      {!debouncedQuery ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
          {['Spicy', 'Vegan', 'Tacos', 'Burgers', 'Gluten-Free', 'Dessert', 'BBQ', 'Noodles'].map(suggestion => (
            <Button 
              key={suggestion} 
              variant="outline" 
              className="h-auto py-3 bg-card"
              onClick={() => {
                setQuery(suggestion);
                setDebouncedQuery(suggestion);
              }}
            >
              {suggestion}
            </Button>
          ))}
        </div>
      ) : isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : results && results.length > 0 ? (
        <div className="space-y-4">
          <p className="text-muted-foreground font-medium mb-4">Found {results.length} results for "{debouncedQuery}"</p>
          {results.map((result, idx) => (
            <Card key={`${result.item.id}-${idx}`} className="overflow-hidden hover:shadow-md transition-shadow">
              <CardContent className="p-0 flex flex-col sm:flex-row">
                {result.item.imageUrl ? (
                  <div className="w-full sm:w-48 h-48 sm:h-auto bg-muted flex-shrink-0">
                    <img src={result.item.imageUrl} alt={result.item.name} className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="w-full sm:w-48 h-48 sm:h-auto bg-primary/10 flex-shrink-0 flex items-center justify-center">
                    <Flame className="w-8 h-8 text-primary/40" />
                  </div>
                )}
                
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="text-xl font-bold font-serif">{result.item.name}</h3>
                      <Link href={`/trucks/${result.truckId}`} className="text-primary hover:underline flex items-center gap-1 mt-1 text-sm font-medium">
                        <MapPin className="w-3 h-3" /> {result.truckName}
                      </Link>
                    </div>
                    <span className="font-bold text-lg whitespace-nowrap ml-4">${result.item.price.toFixed(2)}</span>
                  </div>
                  
                  <p className="text-muted-foreground text-sm mb-4 line-clamp-2">{result.item.description}</p>
                  
                  <div className="mt-auto flex items-center justify-between">
                    <div className="flex gap-2">
                      {result.item.dietary?.map(d => <Badge key={d} variant="outline" className="text-xs">{d}</Badge>)}
                      {result.item.isSpicy && <Badge variant="destructive" className="text-xs">Spicy</Badge>}
                    </div>
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/trucks/${result.truckId}`}>
                        Order <ArrowRight className="w-4 h-4 ml-1" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-muted/30 rounded-xl">
          <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-30" />
          <h3 className="text-xl font-medium mb-2">No items found</h3>
          <p className="text-muted-foreground">Try a different search term or browse the trucks directly.</p>
        </div>
      )}
    </div>
  );
}
