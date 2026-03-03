import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import type { Product } from '../../backend';
import { useCart } from '../../state/cart/CartContext';
import { useGetCallerUserProfile, useAddToWishlist, useRemoveFromWishlist, useGetAverageRating } from '../../hooks/useQueries';
import { toast } from 'sonner';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const { identity } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: averageRating } = useGetAverageRating(product.id);
  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();

  const isInWishlist = userProfile?.wishlist.some((id) => id === product.id) || false;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem(product);
    toast.success('Added to cart');
  };

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!identity) {
      toast.error('Please login to use wishlist');
      return;
    }

    try {
      if (isInWishlist) {
        await removeFromWishlist.mutateAsync(product.id);
        toast.success('Removed from wishlist');
      } else {
        await addToWishlist.mutateAsync(product.id);
        toast.success('Added to wishlist');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to update wishlist');
    }
  };

  return (
    <Link to="/products/$productId" params={{ productId: product.id.toString() }}>
      <Card className="group overflow-hidden hover:shadow-lg transition-shadow h-full flex flex-col">
        <div className="relative aspect-square overflow-hidden bg-muted">
          <img
            src={product.imageUrl || '/assets/generated/empty-search.dim_1200x800.png'}
            alt={product.name}
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
          />
          {product.stock === BigInt(0) && (
            <Badge className="absolute top-2 left-2" variant="destructive">
              Out of Stock
            </Badge>
          )}
          <Button
            variant="secondary"
            size="icon"
            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={handleToggleWishlist}
          >
            <Heart className={`h-4 w-4 ${isInWishlist ? 'fill-current text-red-500' : ''}`} />
          </Button>
        </div>
        <CardContent className="flex-1 p-4">
          <h3 className="font-semibold line-clamp-2 mb-2">{product.name}</h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{product.description}</p>
          {averageRating !== null && averageRating !== undefined && (
            <div className="flex items-center gap-1 text-sm mb-2">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              <span className="font-medium">{averageRating.toFixed(1)}</span>
            </div>
          )}
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold">${Number(product.price).toFixed(2)}</span>
          </div>
        </CardContent>
        <CardFooter className="p-4 pt-0">
          <Button
            className="w-full"
            onClick={handleAddToCart}
            disabled={product.stock === BigInt(0)}
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            Add to Cart
          </Button>
        </CardFooter>
      </Card>
    </Link>
  );
}
