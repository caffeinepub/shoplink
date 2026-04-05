import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, LogIn, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Product } from "../backend";
import { PlatformBadge } from "../components/PlatformBadge";
import { ProductDetail } from "../components/ProductDetail";
import { StarRating } from "../components/StarRating";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useRemoveFromWishlist, useWishlist } from "../hooks/useQueries";

function WishlistItem({
  product,
  index,
  onRemove,
  onClick,
}: {
  product: Product;
  index: number;
  onRemove: (id: bigint) => void;
  onClick: (p: Product) => void;
}) {
  const imageUrl =
    product.imageUrl || `https://picsum.photos/seed/${product.id}/300/300`;
  const lowestListing = product.priceListings.reduce(
    (min, l) => (l.price < min.price ? l : min),
    product.priceListings[0],
  );

  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 16 }}
      transition={{ delay: index * 0.05 }}
      className="bg-card rounded-xl shadow-card overflow-hidden flex"
      data-ocid={`wishlist.item.${index + 1}`}
    >
      <button
        type="button"
        onClick={() => onClick(product)}
        className="flex-shrink-0"
      >
        <img
          src={imageUrl}
          alt={product.name}
          className="w-24 h-24 object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              `https://picsum.photos/seed/${product.id}/300/300`;
          }}
        />
      </button>
      <div className="flex-1 p-3 flex flex-col justify-between">
        <div>
          <button
            type="button"
            className="text-sm font-semibold line-clamp-2 leading-tight text-left w-full"
            onClick={() => onClick(product)}
          >
            {product.name}
          </button>
          <StarRating rating={product.rating} size={11} />
        </div>
        <div className="flex items-center justify-between mt-2">
          <div>
            {lowestListing && (
              <p className="text-base font-bold text-primary">
                ₹{lowestListing.price.toLocaleString()}
              </p>
            )}
            <div className="flex flex-wrap gap-1 mt-0.5">
              {product.priceListings.map((l) => (
                <PlatformBadge key={l.platform} platform={l.platform} />
              ))}
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="text-red-500 hover:bg-red-50 h-8 w-8"
            onClick={() => onRemove(product.id)}
            data-ocid={`wishlist.delete_button.${index + 1}`}
          >
            <Trash2 size={16} />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

export function WishlistScreen() {
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const { data: wishlist = [], isLoading } = useWishlist();
  const removeFromWishlist = useRemoveFromWishlist();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const handleRemove = async (productId: bigint) => {
    try {
      await removeFromWishlist.mutateAsync(productId);
      toast.success("Removed from wishlist");
    } catch {
      toast.error("Failed to remove");
    }
  };

  return (
    <div className="flex flex-col min-h-full">
      <div className="brand-gradient px-4 pt-10 pb-5">
        <h1 className="text-white text-2xl font-extrabold">❤️ Wishlist</h1>
        <p className="text-white/80 text-sm mt-0.5">
          {isAuthenticated
            ? `${wishlist.length} saved items`
            : "Login to see your saved items"}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        {!isAuthenticated ? (
          <div
            className="flex flex-col items-center justify-center py-16 text-center"
            data-ocid="wishlist.empty_state"
          >
            <p className="text-6xl mb-4">❤️</p>
            <h2 className="text-lg font-bold mb-2">Save your favorites</h2>
            <p className="text-sm text-muted-foreground mb-6">
              Login to save and track your favorite products
            </p>
            <Button
              type="button"
              onClick={login}
              disabled={isLoggingIn}
              className="brand-gradient text-white border-0 gap-2"
              data-ocid="wishlist.primary_button"
            >
              {isLoggingIn ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <LogIn size={16} />
              )}
              Login to Continue
            </Button>
          </div>
        ) : isLoading ? (
          <div className="space-y-3" data-ocid="wishlist.loading_state">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 rounded-xl" />
            ))}
          </div>
        ) : wishlist.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-16 text-center"
            data-ocid="wishlist.empty_state"
          >
            <p className="text-6xl mb-4">🤍</p>
            <h2 className="text-lg font-bold mb-2">Your wishlist is empty</h2>
            <p className="text-sm text-muted-foreground">
              Browse products and tap the heart to save them
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {wishlist.map((product, i) => (
              <WishlistItem
                key={product.id.toString()}
                product={product}
                index={i}
                onRemove={handleRemove}
                onClick={setSelectedProduct}
              />
            ))}
          </div>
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
