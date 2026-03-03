import { useParams } from '@tanstack/react-router';
import { useSearchProducts } from '../hooks/useQueries';
import ProductCard from '../components/products/ProductCard';
import { ProductGridSkeleton } from '../components/feedback/LoadingSkeletons';
import EmptyState from '../components/feedback/EmptyState';

export default function CategoryPage() {
  const { categoryName } = useParams({ from: '/category/$categoryName' });
  const { data: products, isLoading } = useSearchProducts({
    searchText: '',
    category: categoryName,
    minPrice: null,
    maxPrice: null,
    sortBy: null,
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">{categoryName}</h1>
        <p className="text-muted-foreground">{products?.length || 0} products</p>
      </div>

      {isLoading ? (
        <ProductGridSkeleton />
      ) : products && products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id.toString()} product={product} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No products in this category"
          description="Check back soon for new products"
          illustration="/assets/generated/empty-search.dim_1200x800.png"
          actionLabel="Browse All Products"
          actionTo="/products"
        />
      )}
    </div>
  );
}
