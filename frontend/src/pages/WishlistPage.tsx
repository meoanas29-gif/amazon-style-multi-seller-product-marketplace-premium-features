import { useGetWishlist } from '../hooks/useQueries';
import ProductCard from '../components/products/ProductCard';
import { ProductGridSkeleton } from '../components/feedback/LoadingSkeletons';
import EmptyState from '../components/feedback/EmptyState';

export default function WishlistPage() {
  const { data: products, isLoading } = useGetWishlist();

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">My Wishlist</h1>
        <ProductGridSkeleton />
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">My Wishlist</h1>
        <EmptyState
          title="Your wishlist is empty"
          description="Save products you love to your wishlist"
          actionLabel="Browse Products"
          actionTo="/products"
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">My Wishlist</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((product) => (
          <ProductCard key={product.id.toString()} product={product} />
        ))}
      </div>
    </div>
  );
}
