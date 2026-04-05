import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Product } from "../backend";
import { ProductCard } from "../components/ProductCard";
import { ProductDetail } from "../components/ProductDetail";
import { useSearchProducts } from "../hooks/useQueries";

export function SearchScreen({ onBack }: { onBack: () => void }) {
  const [query, setQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { data: results = [], isLoading } = useSearchProducts(query);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <div className="brand-gradient px-4 pt-10 pb-4">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="text-white hover:bg-white/20 rounded-full"
            data-ocid="search.button"
          >
            <ArrowLeft size={20} />
          </Button>
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products..."
              className="pl-9 pr-9 bg-white rounded-xl border-0"
              data-ocid="search.search_input"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                <X size={14} className="text-muted-foreground" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        {!query.trim() ? (
          <div className="text-center py-16" data-ocid="search.empty_state">
            <p className="text-5xl mb-3">🔍</p>
            <p className="text-base font-semibold text-foreground">
              Find what you're looking for
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Search for electronics, fashion, books & more
            </p>
            <div className="flex flex-wrap gap-2 justify-center mt-4">
              {["iPhone", "Saree", "Headphones", "Books", "Shoes"].map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() => setQuery(s)}
                  className="px-3 py-1.5 rounded-full bg-muted text-sm text-foreground hover:bg-accent transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : isLoading ? (
          <div
            className="grid grid-cols-2 gap-3"
            data-ocid="search.loading_state"
          >
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-56 rounded-xl" />
            ))}
          </div>
        ) : results.length === 0 ? (
          <div className="text-center py-16" data-ocid="search.empty_state">
            <p className="text-5xl mb-3">😕</p>
            <p className="text-base font-semibold">No results for "{query}"</p>
            <p className="text-sm text-muted-foreground mt-1">
              Try a different keyword
            </p>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-3">
              {results.length} results for "{query}"
            </p>
            <div className="grid grid-cols-2 gap-3">
              {results.map((product, i) => (
                <ProductCard
                  key={product.id.toString()}
                  product={product}
                  onClick={setSelectedProduct}
                  index={i}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <ProductDetail
        product={selectedProduct}
        open={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}
