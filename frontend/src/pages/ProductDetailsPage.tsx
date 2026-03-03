import { useParams } from '@tanstack/react-router';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ShoppingCart, Heart, Store } from 'lucide-react';
import {
  useGetProduct,
  useGetReviewsForProduct,
  useGetAverageRating,
  useAddToRecentlyViewed,
  useAddToWishlist,
  useRemoveFromWishlist,
  useGetCallerUserProfile,
  useGetStoreProfile,
} from '../hooks/useQueries';
import { useCart } from '../state/cart/CartContext';
import { ProductDetailsSkeleton } from '../components/feedback/LoadingSkeletons';
import RatingStars from '../components/reviews/RatingStars';
import ReviewsList from '../components/reviews/ReviewsList';
import ReviewForm from '../components/reviews/ReviewForm';
import { toast } from 'sonner';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Link } from '@tanstack/react-router';

export default function ProductDetailsPage() {
  const { productId } = useParams({ from: '/products/$productId' });
  const { identity } = useInternetIdentity();
  const { addItem } = useCart();
  const { data: product, isLoading } = useGetProduct(BigInt(productId));
  const { data: reviews } = useGetReviewsForProduct(BigInt(productId));
  const { data: averageRating } = useGetAverageRating(BigInt(productId));
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: storeProfile } = useGetStoreProfile(product?.storeId || null);
  const addToRecentlyViewed = useAddToRecentlyViewed();
  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();

  useEffect(() => {
    if (product) {
      addToRecentlyViewed.mutate(product.id);
    }
  }, [product?.id]);

  const isInWishlist = userProfile?.wishlist.some((id) => id === product?.id) || false;

  const handleAddToCart = () => {
    if (product) {
      addItem(product);
      toast.success('Added to cart');
    }
  };

  const handleToggleWishlist = async () => {
    if (!identity) {
      toast.error('Please login to use wishlist');
      return;
    }

    if (!product) return;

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

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <ProductDetailsSkeleton />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-16">
          <h2 className="text-2xl font-bold mb-4">Product Not Found</h2>
          <Button asChild>
            <Link to="/products">Browse Products</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid md:grid-cols-2 gap-8 mb-12">
        <div className="relative aspect-square rounded-lg overflow-hidden bg-muted">
          <img
            src={product.imageUrl || '/assets/generated/empty-search.dim_1200x800.png'}
            alt={product.name}
            className="object-cover w-full h-full"
          />
        </div>

        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
            {averageRating !== null && averageRating !== undefined && (
              <div className="flex items-center gap-2 mb-4">
                <RatingStars rating={averageRating} size="lg" />
                <span className="text-lg font-medium">{averageRating.toFixed(1)}</span>
                <span className="text-muted-foreground">({reviews?.length || 0} reviews)</span>
              </div>
            )}
            <div className="flex items-baseline gap-4 mb-4">
              <span className="text-4xl font-bold">${Number(product.price).toFixed(2)}</span>
              {product.stock === BigInt(0) ? (
                <Badge variant="destructive">Out of Stock</Badge>
              ) : (
                <Badge variant="secondary">{Number(product.stock)} in stock</Badge>
              )}
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="font-semibold mb-2">Description</h3>
            <p className="text-muted-foreground">{product.description}</p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Category</h3>
            <Badge variant="outline">{product.category}</Badge>
          </div>

          {storeProfile && (
            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Store className="h-5 w-5" />
                <h3 className="font-semibold">{storeProfile.name}</h3>
              </div>
              <p className="text-sm text-muted-foreground">{storeProfile.description}</p>
            </div>
          )}

          <div className="flex gap-4">
            <Button
              size="lg"
              className="flex-1"
              onClick={handleAddToCart}
              disabled={product.stock === BigInt(0)}
            >
              <ShoppingCart className="h-5 w-5 mr-2" />
              Add to Cart
            </Button>
            <Button size="lg" variant="outline" onClick={handleToggleWishlist}>
              <Heart className={`h-5 w-5 ${isInWishlist ? 'fill-current text-red-500' : ''}`} />
            </Button>
          </div>
        </div>
      </div>

      <Tabs defaultValue="reviews" className="w-full">
        <TabsList>
          <TabsTrigger value="reviews">Reviews ({reviews?.length || 0})</TabsTrigger>
          <TabsTrigger value="write">Write a Review</TabsTrigger>
        </TabsList>
        <TabsContent value="reviews" className="mt-6">
          <ReviewsList reviews={reviews || []} />
        </TabsContent>
        <TabsContent value="write" className="mt-6">
          {identity ? (
            <ReviewForm productId={product.id} />
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">Please login to write a review</p>
              <Button>Login</Button>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
