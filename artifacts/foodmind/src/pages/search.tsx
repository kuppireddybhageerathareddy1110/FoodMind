import { useState } from "react";
import { Link, useSearch } from "wouter";
import { Search, Sparkles, Leaf, Flame, ShoppingCart } from "lucide-react";
import { useSearchMenu, getSearchMenuQueryKey, MenuItem } from "@workspace/api-client-react";
import { useCart } from "@/lib/cart-context";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useDebounce } from "@/hooks/use-debounce";

const QUICK_SEARCHES = [
  "spicy tacos", "vegan options", "gluten free", "vegetarian", "BBQ", "fresh seafood", "ramen", "popular items",
];

export default function SearchPage() {
  const routeSearch = useSearch();
  const params = new URLSearchParams(routeSearch);
  const [query, setQuery] = useState(params.get("q") ?? "");
  const debouncedQ = useDebounce(query, 500);
  const { addToCart } = useCart();
  const { toast } = useToast();

  const { data: results, isLoading } = useSearchMenu(
    debouncedQ ? { q: debouncedQ } : undefined,
    {
      query: {
        enabled: !!debouncedQ,
        queryKey: getSearchMenuQueryKey(debouncedQ ? { q: debouncedQ } : undefined),
      },
    }
  );

  const handleAdd = (item: MenuItem, truckId: number) => {
    addToCart(truckId, item, 1);
    toast({ title: `Added ${item.name} to cart` });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-5 h-5 text-primary" />
          <h1 className="text-3xl font-bold">Semantic Menu Search</h1>
        </div>
        <p className="text-muted-foreground">Search across all menus with natural language — try "spicy vegetarian" or "gluten free desserts"</p>
      </div>

      {/* Search Input */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="What are you craving? Try 'vegan ramen' or 'spicy beef'..."
          className="pl-12 h-14 text-base bg-card border-card-border focus:border-primary/50 rounded-xl"
          data-testid="input-semantic-search"
        />
      </div>

      {/* Quick searches */}
      {!query && (
        <div className="mb-8">
          <p className="text-xs text-muted-foreground mb-3 uppercase tracking-wider">Try these searches</p>
          <div className="flex flex-wrap gap-2">
            {QUICK_SEARCHES.map((q) => (
              <button
                key={q}
                onClick={() => setQuery(q)}
                className="text-sm px-4 py-2 rounded-full border border-border text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors"
                data-testid={`quick-search-${q.replace(/\s+/g, "-")}`}
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {isLoading && debouncedQ && (
        <div className="space-y-3">
          {[0,1,2,3].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
        </div>
      )}

      {results && results.length > 0 && !isLoading && (
        <div>
          <p className="text-sm text-muted-foreground mb-4">
            Found <span className="text-foreground font-semibold">{results.length}</span> results for "{debouncedQ}"
          </p>
          <div className="space-y-3">
            {results.map((result, i) => (
              <div
                key={`${result.truckId}-${result.item.id}-${i}`}
                className="flex items-center gap-4 bg-card border border-card-border rounded-xl p-4 hover:border-primary/30 transition-colors"
                data-testid={`search-result-${result.item.id}`}
              >
                {result.item.imageUrl && (
                  <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0">
                    <img src={result.item.imageUrl} alt={result.item.name} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h4 className="font-semibold text-sm">{result.item.name}</h4>
                    {result.item.isPopular && <Badge className="text-xs px-1.5 py-0 h-4 bg-secondary/20 text-secondary border-0">Popular</Badge>}
                    {result.item.isSpicy && <Flame className="w-3.5 h-3.5 text-primary" />}
                    {result.item.dietary?.includes("vegan") && <Leaf className="w-3.5 h-3.5 text-green-400" />}
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-1 mb-1">{result.item.description}</p>
                  <div className="flex items-center gap-2">
                    <Link href={`/trucks/${result.truckId}`}>
                      <span className="text-xs text-primary hover:underline">{result.truckName}</span>
                    </Link>
                    <span className="text-xs text-muted-foreground">•</span>
                    <span className="text-xs text-muted-foreground">{result.item.category}</span>
                    {result.item.dietary && result.item.dietary.length > 0 && (
                      <>
                        <span className="text-xs text-muted-foreground">•</span>
                        <span className="text-xs text-muted-foreground">{result.item.dietary.join(", ")}</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-primary font-bold text-sm">${result.item.price.toFixed(2)}</span>
                  <Button size="sm" onClick={() => handleAdd(result.item, result.truckId)} className="bg-primary hover:bg-primary/90 text-xs h-8 gap-1.5" data-testid={`button-add-result-${result.item.id}`}>
                    <ShoppingCart className="w-3 h-3" /> Add
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {debouncedQ && results && results.length === 0 && !isLoading && (
        <div className="text-center py-16">
          <Search className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <h3 className="font-semibold mb-1">No results found</h3>
          <p className="text-muted-foreground text-sm">Try different keywords or browse all trucks</p>
          <Link href="/discover">
            <Button variant="outline" className="mt-4">Browse All Trucks</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
