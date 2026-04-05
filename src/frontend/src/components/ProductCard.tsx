import { Badge } from "@/components/ui/badge";
import { motion } from "motion/react";
import type { Product } from "../backend";
import { PlatformBadge } from "./PlatformBadge";
import { StarRating } from "./StarRating";

interface ProductCardProps {
  product: Product;
  onClick: (product: Product) => void;
  index?: number;
}

export function ProductCard({ product, onClick, index = 0 }: ProductCardProps) {
  const lowestListing = product.priceListings.reduce(
    (min, l) => (l.price < min.price ? l : min),
    product.priceListings[0],
  );
  const maxDiscount = Math.max(
    ...product.priceListings.map((l) => l.discountPercent),
  );
  const imageUrl =
    product.imageUrl || `https://picsum.photos/seed/${product.id}/300/300`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className="bg-card rounded-xl shadow-card hover:shadow-card-hover transition-shadow cursor-pointer overflow-hidden"
      onClick={() => onClick(product)}
      data-ocid={`product.item.${index + 1}`}
    >
      <div className="relative">
        <img
          src={imageUrl}
          alt={product.name}
          className="w-full h-40 object-cover"
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              `https://picsum.photos/seed/${product.id}/300/300`;
          }}
        />
        {maxDiscount > 0 && (
          <Badge className="absolute top-2 right-2 bg-red-500 text-white border-0 text-xs font-bold">
            -{Math.round(maxDiscount)}%
          </Badge>
        )}
      </div>
      <div className="p-3 space-y-1.5">
        <p className="text-sm font-semibold text-foreground line-clamp-2 leading-tight">
          {product.name}
        </p>
        <StarRating rating={product.rating} />
        <div className="flex items-center justify-between">
          {lowestListing ? (
            <div>
              <p className="text-base font-bold text-primary">
                ₹{lowestListing.price.toLocaleString()}
              </p>
              {lowestListing.originalPrice > lowestListing.price && (
                <p className="text-xs text-muted-foreground line-through">
                  ₹{lowestListing.originalPrice.toLocaleString()}
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Price N/A</p>
          )}
        </div>
        <div className="flex flex-wrap gap-1">
          {product.priceListings.map((l) => (
            <PlatformBadge key={l.platform} platform={l.platform} />
          ))}
        </div>
      </div>
    </motion.div>
  );
}
