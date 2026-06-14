import { useState, useEffect } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useListTrucks, getListTrucksQueryKey } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import TruckCard from "@/components/truck-card";
import { useDebounce } from "@/hooks/use-debounce";

const CUISINES = ["Mexican", "Japanese", "Korean", "BBQ", "Indian", "Thai", "Mediterranean", "American"];

export default function Discover() {
  const [searchInput, setSearchInput] = useState("");
  const [selectedCuisine, setSelectedCuisine] = useState<string | undefined>();
  const [onlyOpen, setOnlyOpen] = useState(false);

  const debouncedSearch = useDebounce(searchInput, 400);

  const params = {
    search: debouncedSearch || undefined,
    cuisine: selectedCuisine,
    isOpen: onlyOpen ? true : undefined,
  };

  const { data: trucks, isLoading } = useListTrucks(params, {
    query: { queryKey: getListTrucksQueryKey(params) },
  });

  const hasFilters = !!debouncedSearch || !!selectedCuisine || onlyOpen;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Discover Trucks</h1>
        <p className="text-muted-foreground">Explore food trucks near you. Filter by cuisine, availability, or search by name.</p>
      </div>

      {/* Search & Filters */}
      <div className="bg-card border border-card-border rounded-xl p-5 mb-8 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name, cuisine, or description..."
            className="pl-10 bg-accent border-input"
            data-testid="input-search-trucks"
          />
          {searchInput && (
            <button
              onClick={() => setSearchInput("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              data-testid="button-clear-search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" /> Cuisine:
          </div>
          {CUISINES.map((c) => (
            <button
              key={c}
              onClick={() => setSelectedCuisine(selectedCuisine === c ? undefined : c)}
              data-testid={`filter-cuisine-${c}`}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                selectedCuisine === c
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
              }`}
            >
              {c}
            </button>
          ))}
          <button
            onClick={() => setOnlyOpen(!onlyOpen)}
            data-testid="filter-open"
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ml-auto ${
              onlyOpen
                ? "bg-green-500/20 text-green-400 border-green-500/40"
                : "border-border text-muted-foreground hover:border-green-500/40"
            }`}
          >
            Open Now
          </button>
          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-muted-foreground"
              onClick={() => { setSearchInput(""); setSelectedCuisine(undefined); setOnlyOpen(false); }}
              data-testid="button-clear-filters"
            >
              <X className="w-3 h-3 mr-1" /> Clear
            </Button>
          )}
        </div>
      </div>

      {/* Results count */}
      {!isLoading && trucks && (
        <div className="flex items-center gap-2 mb-5">
          <span className="text-sm text-muted-foreground">
            {trucks.length} truck{trucks.length !== 1 ? "s" : ""} found
          </span>
          {hasFilters && (
            <Badge variant="secondary" className="text-xs">Filtered</Badge>
          )}
        </div>
      )}

      {/* Grid */}
      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[0,1,2,3,4,5].map(i => (
            <div key={i} className="bg-card border border-card-border rounded-xl overflow-hidden">
              <Skeleton className="h-44 w-full" />
              <div className="p-4 space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : trucks && trucks.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {trucks.map((truck) => (
            <TruckCard key={truck.id} truck={truck} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🍽</div>
          <h3 className="text-lg font-semibold mb-2">No trucks found</h3>
          <p className="text-muted-foreground text-sm">Try adjusting your search or filters</p>
          <Button variant="outline" className="mt-4" onClick={() => { setSearchInput(""); setSelectedCuisine(undefined); setOnlyOpen(false); }}>
            Clear all filters
          </Button>
        </div>
      )}
    </div>
  );
}
