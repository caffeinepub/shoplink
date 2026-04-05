import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Bell, Search } from "lucide-react";
import { useState } from "react";
import { Category, type Deal, type Product } from "../backend";
import { PlatformBadge } from "../components/PlatformBadge";
import { ProductCard } from "../components/ProductCard";
import { ProductDetail } from "../components/ProductDetail";
import { useAllProducts, useDeals } from "../hooks/useQueries";

const CATEGORIES = [
  { label: "All", value: null },
  { label: "Electronics", value: Category.electronics },
  { label: "Fashion", value: Category.fashion },
  { label: "Home", value: Category.home },
  { label: "Beauty", value: Category.beauty },
  { label: "Sports", value: Category.sports },
  { label: "Books", value: Category.books },
];

function DealCard({
  deal,
  onClick,
}: { deal: Deal; onClick: (p: Product) => void }) {
  const imageUrl =
    deal.product.imageUrl ||
    `https://picsum.photos/seed/${deal.product.id}/300/300`;
  return (
    <button
      type="button"
      className="min-w-[160px] max-w-[160px] bg-card rounded-xl overflow-hidden shadow-card cursor-pointer flex-shrink-0 text-left"
      onClick={() => onClick(deal.product)}
    >
      <div className="relative">
        <img
          src={imageUrl}
          alt={deal.product.name}
          className="w-full h-28 object-cover"
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              `https://picsum.photos/seed/${deal.product.id}/300/300`;
          }}
        />
        <Badge className="absolute top-2 left-2 bg-red-500 text-white border-0 text-xs font-bold">
          -{Math.round(deal.discountPercent)}%
        </Badge>
      </div>
      <div className="p-2.5">
        <p className="text-xs font-semibold line-clamp-2 leading-tight mb-1.5">
          {deal.product.name}
        </p>
        <p className="text-sm font-bold text-primary">
          ₹{deal.newPrice.toLocaleString()}
        </p>
        <p className="text-xs text-muted-foreground line-through">
          ₹{deal.originalPrice.toLocaleString()}
        </p>
        <div className="mt-1.5">
          <PlatformBadge platform={deal.platform} />
        </div>
      </div>
    </button>
  );
}

export function HomeScreen({ onSearchFocus }: { onSearchFocus: () => void }) {
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const { data: products = [], isLoading: productsLoading } = useAllProducts();
  const { data: deals = [], isLoading: dealsLoading } = useDeals();

  const filteredProducts = activeCategory
    ? products.filter((p) => p.category === activeCategory)
    : products;

  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <div className="brand-gradient px-4 pt-10 pb-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-white text-2xl font-extrabold tracking-tight">
              ShopLink
            </h1>
            <p className="text-white/80 text-xs">
              Compare. Save. Shop Smarter.
            </p>
          </div>
          <button
            type="button"
            className="bg-white/20 rounded-full p-2"
            data-ocid="home.button"
          >
            <Bell size={20} className="text-white" />
          </button>
        </div>
        <button
          type="button"
          className="relative w-full"
          onClick={onSearchFocus}
          data-ocid="home.search_input"
        >
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            placeholder="Search phones, clothes, books..."
            className="pl-9 bg-white rounded-xl border-0 shadow-sm cursor-pointer pointer-events-none"
            readOnly
            tabIndex={-1}
          />
        </button>
      </div>

      {/* Category Pills */}
      <div className="bg-card px-4 py-3 border-b border-border">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {CATEGORIES.map((cat) => (
            <button
              type="button"
              key={cat.label}
              onClick={() => setActiveCategory(cat.value)}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                activeCategory === cat.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-accent"
              }`}
              data-ocid="home.tab"
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
        {/* Hot Deals */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold">🔥 Hot Deals</h2>
            <span className="text-xs text-primary font-semibold">See All</span>
          </div>
          {dealsLoading ? (
            <div className="flex gap-3 overflow-x-auto">
              {[1, 2, 3].map((i) => (
                <Skeleton
                  key={i}
                  className="min-w-[160px] h-44 rounded-xl"
                  data-ocid="home.loading_state"
                />
              ))}
            </div>
          ) : (
            <ScrollArea>
              <div className="flex gap-3 pb-2">
                {deals.slice(0, 8).map((deal) => (
                  <DealCard
                    key={deal.product.id.toString()}
                    deal={deal}
                    onClick={setSelectedProduct}
                  />
                ))}
              </div>
            </ScrollArea>
          )}
        </section>

        {/* All Products */}
        <section>
          <h2 className="text-base font-bold mb-3">
            {activeCategory
              ? `${activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)} Products`
              : "All Products"}
          </h2>
          {productsLoading ? (
            <div className="grid grid-cols-2 gap-3">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton
                  key={i}
                  className="h-56 rounded-xl"
                  data-ocid="home.loading_state"
                />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div
              className="text-center py-10 text-muted-foreground"
              data-ocid="home.empty_state"
            >
              <p className="text-4xl mb-2">🛍️</p>
              <p className="text-sm">No products found</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {filteredProducts.map((product, i) => (
                <ProductCard
                  key={product.id.toString()}
                  product={product}
                  onClick={setSelectedProduct}
                  index={i}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      <ProductDetail
        product={selectedProduct}
        open={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}
