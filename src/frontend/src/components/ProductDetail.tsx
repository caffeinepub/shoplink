import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ExternalLink, Heart, HeartOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAddToWishlist,
  useRemoveFromWishlist,
  useWishlist,
} from "../hooks/useQueries";
import { PlatformBadge, getPlatformColor } from "./PlatformBadge";
import { StarRating } from "./StarRating";

interface ProductDetailProps {
  product: Product | null;
  open: boolean;
  onClose: () => void;
}

export function ProductDetail({ product, open, onClose }: ProductDetailProps) {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const { data: wishlist = [] } = useWishlist();
  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();

  if (!product) return null;

  const isWishlisted = wishlist.some((w) => w.id === product.id);
  const imageUrl =
    product.imageUrl || `https://picsum.photos/seed/${product.id}/300/300`;

  const bestDeal = product.priceListings.reduce(
    (best, l) => (l.price < best.price ? l : best),
    product.priceListings[0],
  );

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      toast.error("Please login to add to wishlist");
      return;
    }
    try {
      if (isWishlisted) {
        await removeFromWishlist.mutateAsync(product.id);
        toast.success("Removed from wishlist");
      } else {
        await addToWishlist.mutateAsync(product.id);
        toast.success("Added to wishlist!");
      }
    } catch {
      toast.error("Something went wrong");
    }
  };

  const isPending = addToWishlist.isPending || removeFromWishlist.isPending;

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent
        side="bottom"
        className="max-w-md mx-auto rounded-t-2xl max-h-[90vh] overflow-y-auto p-0"
      >
        <div className="relative">
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-56 object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                `https://picsum.photos/seed/${product.id}/300/300`;
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4">
            <h2 className="text-white font-bold text-lg leading-tight">
              {product.name}
            </h2>
            <div className="flex items-center gap-2 mt-1">
              <StarRating rating={product.rating} size={14} />
            </div>
          </div>
          <Button
            size="icon"
            variant="ghost"
            className="absolute top-3 right-3 bg-white/90 hover:bg-white rounded-full w-9 h-9"
            onClick={handleWishlist}
            disabled={isPending}
            data-ocid="product.toggle"
          >
            {isPending ? (
              <Loader2 size={16} className="animate-spin" />
            ) : isWishlisted ? (
              <HeartOff size={16} className="text-red-500" />
            ) : (
              <Heart size={16} className="text-red-500" />
            )}
          </Button>
        </div>

        <div className="p-4 space-y-4">
          <SheetHeader className="text-left p-0">
            <SheetTitle className="text-lg">{product.name}</SheetTitle>
          </SheetHeader>

          <p className="text-sm text-muted-foreground leading-relaxed">
            {product.description}
          </p>

          <div>
            <h3 className="text-sm font-semibold mb-3">Price Comparison</h3>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">Platform</TableHead>
                  <TableHead className="text-xs">Price</TableHead>
                  <TableHead className="text-xs">Discount</TableHead>
                  <TableHead className="text-xs" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {product.priceListings.map((listing, i) => (
                  <TableRow
                    key={listing.platform}
                    className={
                      listing.platform === bestDeal?.platform
                        ? "bg-green-50"
                        : ""
                    }
                    data-ocid={`product.row.${i + 1}`}
                  >
                    <TableCell className="py-2">
                      <div className="flex items-center gap-1.5">
                        <PlatformBadge platform={listing.platform} />
                        {listing.platform === bestDeal?.platform && (
                          <Badge className="bg-green-500 text-white text-xs border-0 px-1.5">
                            Best
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="py-2">
                      <div>
                        <p className="font-bold text-sm">
                          ₹{listing.price.toLocaleString()}
                        </p>
                        {listing.originalPrice > listing.price && (
                          <p className="text-xs text-muted-foreground line-through">
                            ₹{listing.originalPrice.toLocaleString()}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="py-2">
                      {listing.discountPercent > 0 && (
                        <Badge
                          className="text-white border-0 text-xs font-bold"
                          style={{
                            backgroundColor: getPlatformColor(listing.platform),
                          }}
                        >
                          -{Math.round(listing.discountPercent)}%
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="py-2">
                      <Button
                        size="sm"
                        className="text-white h-7 text-xs px-2"
                        style={{
                          backgroundColor: getPlatformColor(listing.platform),
                        }}
                        onClick={() =>
                          window.open(listing.productUrl, "_blank")
                        }
                        data-ocid={`product.primary_button.${i + 1}`}
                      >
                        Buy <ExternalLink size={10} className="ml-1" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
