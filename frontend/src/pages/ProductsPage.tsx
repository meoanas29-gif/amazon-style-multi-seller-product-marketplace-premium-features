import { useState, useMemo } from 'react';
import { useSearch } from '@tanstack/react-router';
import { useSearchProducts } from '../hooks/useQueries';
import ProductCard from '../components/products/ProductCard';
import ProductFilters from '../components/products/ProductFilters';
import { ProductGridSkeleton } from '../components/feedback/LoadingSkeletons';
import EmptyState from '../components/feedback/EmptyState';
import { Button } from '@/components/ui/button';

export default function ProductsPage() {
  const searchParams = useSearch({ from: '/products' }) as { q?: string };
  const [category, setCategory] = useState('All');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState('relevance');
  const [displayCount, setDisplayCount] = useState(12);

  const { data: products, isLoading } = useSearchProducts({
    searchText: searchParams.q || '',
    category: category === 'All' ? null : category,
    minPrice: minPrice ? BigInt(Math.floor(parseFloat(minPrice) * 100)) : null,
    maxPrice: maxPrice ? BigInt(Math.floor(parseFloat(maxPrice) * 100)) : null,
    sortBy: sortBy === 'relevance' ? null : sortBy,
  });

  const displayedProducts = useMemo(() => {
    return products?.slice(0, displayCount) || [];
  }, [products, displayCount]);

  const hasMore = (products?.length || 0) > displayCount;

  const handleReset = () => {
    setCategory('All');
    setMinPrice('');
    setMaxPrice('');
    setSortBy('relevance');
  };

  const handleLoadMore = () => {
    setDisplayCount((prev) => prev + 12);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">
          {searchParams.q ? `Search Results for "${searchParams.q}"` : 'All Products'}
        </h1>
        <p className="text-muted-foreground">
          {products?.length || 0} products found
        </p>
      </div>

      <div className="grid lg:grid-cols-4 gap-8">
        <aside className="lg:col-span-1">
          <ProductFilters
            category={category}
            minPrice={minPrice}
            maxPrice={maxPrice}
            sortBy={sortBy}
            onCategoryChange={setCategory}
            onMinPriceChange={setMinPrice}
            onMaxPriceChange={setMaxPrice}
            onSortByChange={setSortBy}
            onReset={handleReset}
          />
        </aside>

        <div className="lg:col-span-3">
          {isLoading ? (
            <ProductGridSkeleton />
          ) : displayedProducts.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {displayedProducts.map((product) => (
                  <ProductCard key={product.id.toString()} product={product} />
                ))}
              </div>
              {hasMore && (
                <div className="mt-8 text-center">
                  <Button onClick={handleLoadMore} size="lg">
                    Load More Products
                  </Button>
                </div>
              )}
            </>
          ) : (
            <EmptyState
              title="No products found"
              description="Try adjusting your filters or search terms"
              illustration="/assets/generated/empty-search.dim_1200x800.png"
              actionLabel="Clear Filters"
              actionTo="/products"
            />
          )}
        </div>
      </div>
    </div>
  );
}
