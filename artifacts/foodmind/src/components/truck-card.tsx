import { Link } from "wouter";
import { Star, MapPin, Clock, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { FoodTruck } from "@workspace/api-client-react";

interface TruckCardProps {
  truck: FoodTruck;
}

const cuisineGradients: Record<string, string> = {
  Mexican: "from-orange-600 to-red-700",
  Japanese: "from-red-700 to-pink-800",
  Korean: "from-purple-700 to-indigo-800",
  BBQ: "from-amber-700 to-orange-800",
  Indian: "from-yellow-600 to-orange-700",
  Thai: "from-green-700 to-teal-800",
  Mediterranean: "from-blue-700 to-cyan-800",
  American: "from-slate-600 to-slate-800",
};

function getCuisineGradient(cuisine: string) {
  return cuisineGradients[cuisine] ?? "from-primary/60 to-primary/80";
}

export default function TruckCard({ truck }: TruckCardProps) {
  return (
    <Link href={`/trucks/${truck.id}`} data-testid={`card-truck-${truck.id}`}>
      <div className="group bg-card border border-card-border rounded-xl overflow-hidden hover:border-primary/40 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10 hover:-translate-y-0.5 cursor-pointer">
        {/* Image */}
        <div className="relative h-44 overflow-hidden">
          {truck.imageUrl ? (
            <img
              src={truck.imageUrl}
              alt={truck.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
                (e.target as HTMLImageElement).nextElementSibling?.classList.remove("hidden");
              }}
            />
          ) : null}
          <div
            className={`w-full h-full bg-gradient-to-br ${getCuisineGradient(truck.cuisine)} flex items-center justify-center ${truck.imageUrl ? "hidden" : ""}`}
          >
            <span className="text-4xl font-black text-white/20 uppercase tracking-widest">
              {truck.cuisine}
            </span>
          </div>
          {/* Status badge */}
          <div className="absolute top-3 left-3">
            <Badge
              className={`text-xs font-semibold ${
                truck.isOpen
                  ? "bg-green-500/90 text-white border-0"
                  : "bg-muted/90 text-muted-foreground border-0"
              }`}
              data-testid={`status-truck-${truck.id}`}
            >
              {truck.isOpen ? "Open" : "Closed"}
            </Badge>
          </div>
          {/* Price range */}
          <div className="absolute top-3 right-3">
            <span className="text-xs font-mono bg-background/80 backdrop-blur-sm px-2 py-1 rounded-md text-muted-foreground">
              {truck.priceRange}
            </span>
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div>
              <h3 className="font-bold text-base text-foreground group-hover:text-primary transition-colors leading-tight">
                {truck.name}
              </h3>
              <div className="flex items-center gap-1.5 mt-1">
                <Tag className="w-3 h-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground font-medium">{truck.cuisine}</span>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <Star className="w-3.5 h-3.5 text-secondary fill-secondary" />
              <span className="text-sm font-semibold text-secondary">{truck.rating.toFixed(1)}</span>
              {truck.reviewCount != null && (
                <span className="text-xs text-muted-foreground">({truck.reviewCount})</span>
              )}
            </div>
          </div>

          <p className="text-xs text-muted-foreground line-clamp-2 mb-3 leading-relaxed">
            {truck.description}
          </p>

          <div className="flex items-center gap-1.5">
            <MapPin className="w-3 h-3 text-muted-foreground shrink-0" />
            <span className="text-xs text-muted-foreground truncate">{truck.location}</span>
          </div>

          {truck.tags && truck.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-3">
              {truck.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2 py-0.5 rounded-full bg-accent text-accent-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
