import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ExternalLink } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { Deal, Product } from "../backend";
import { PlatformBadge, getPlatformColor } from "../components/PlatformBadge";
import { ProductDetail } from "../components/ProductDetail";
import { StarRating } from "../components/StarRating";
import { useDeals } from "../hooks/useQueries";

function DealCard({
  deal,
  index,
  onProductClick,
}: { deal: Deal; index: number; onProductClick: (p: Product) => void }) {
  const imageUrl =
    deal.product.imageUrl ||
    `https://picsum.photos/seed/${deal.product.id}/300/300`;
  const bestListing = deal.product.priceListings.find(
    (l) => l.platform === deal.platform,
  );

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.3 }}
      className="bg-card rounded-xl overflow-hidden shadow-card"
      data-ocid={`deals.item.${index + 1}`}
    >
      <div className="flex gap-0">
        <button
          type="button"
          className="relative w-28 flex-shrink-0"
          onClick={() => onProductClick(deal.product)}
        >
          <img
            src={imageUrl}
            alt={deal.product.name}
            className="w-28 h-28 object-cover"
            loading="lazy"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                `https://picsum.photos/seed/${deal.product.id}/300/300`;
            }}
          />
          <Badge className="absolute top-2 left-2 bg-red-500 text-white border-0 text-xs font-extrabold">
            -{Math.round(deal.discountPercent)}%
          </Badge>
        </button>
        <div className="flex-1 p-3 flex flex-col justify-between">
          <button
            type="button"
            className="text-left"
            onClick={() => onProductClick(deal.product)}
          >
            <p className="text-sm font-semibold line-clamp-2 leading-tight mb-1">
              {deal.product.name}
            </p>
            <StarRating rating={deal.product.rating} />
          </button>
          <div className="mt-2">
            <div className="flex items-baseline gap-2">
              <p className="text-lg font-extrabold text-primary">
                ₹{deal.newPrice.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground line-through">
                ₹{deal.originalPrice.toLocaleString()}
              </p>
            </div>
            <p className="text-xs text-green-600 font-semibold">
              Save ₹{(deal.originalPrice - deal.newPrice).toLocaleString()}
            </p>
            <div className="flex items-center justify-between mt-2">
              <PlatformBadge platform={deal.platform} />
              {bestListing && (
                <Button
                  type="button"
                  size="sm"
                  className="h-7 text-xs px-3 text-white border-0"
                  style={{ backgroundColor: getPlatformColor(deal.platform) }}
                  onClick={() => window.open(bestListing.productUrl, "_blank")}
                  data-ocid={`deals.primary_button.${index + 1}`}
                >
                  Buy <ExternalLink size={10} className="ml-1" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export function DealsScreen() {
  const { data: deals = [], isLoading } = useDeals();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  return (
    <div className="flex flex-col min-h-full">
      <div className="brand-gradient px-4 pt-10 pb-5">
        <h1 className="text-white text-2xl font-extrabold">🔥 Hot Deals</h1>
        <p className="text-white/80 text-sm mt-0.5">
          Best prices across Flipkart, Amazon & Meesho
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {isLoading ? (
          [1, 2, 3, 4, 5].map((i) => (
            <Skeleton
              key={`skeleton-${i}`}
              className="h-28 rounded-xl"
              data-ocid="deals.loading_state"
            />
          ))
        ) : deals.length === 0 ? (
          <div className="text-center py-16" data-ocid="deals.empty_state">
            <p className="text-5xl mb-3">🏷️</p>
            <p className="text-base font-semibold">
              No deals available right now
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Check back soon!
            </p>
          </div>
        ) : (
          deals.map((deal, i) => (
            <DealCard
              key={deal.product.id.toString()}
              deal={deal}
              index={i}
              onProductClick={setSelectedProduct}
            />
          ))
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
