import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight, ShoppingBag, Store, Shield } from 'lucide-react';
import { useSearchProducts } from '../hooks/useQueries';
import ProductCard from '../components/products/ProductCard';
import { ProductGridSkeleton } from '../components/feedback/LoadingSkeletons';

const FEATURED_CATEGORIES = [
  { name: 'Electronics', icon: '📱' },
  { name: 'Fashion', icon: '👗' },
  { name: 'Home', icon: '🏠' },
  { name: 'Sports', icon: '⚽' },
  { name: 'Books', icon: '📚' },
  { name: 'Toys', icon: '🧸' },
];

export default function HomePage() {
  const { data: newProducts, isLoading } = useSearchProducts({
    searchText: '',
    category: null,
    minPrice: null,
    maxPrice: null,
    sortBy: 'newest',
  });

  const featuredProducts = newProducts?.slice(0, 8) || [];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-amber-50 to-stone-100 dark:from-stone-900 dark:to-stone-800">
        <div className="container mx-auto px-4 py-16 md:py-24">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
                Discover Premium Products from Trusted Sellers
              </h1>
              <p className="text-lg text-muted-foreground mb-8">
                Shop from a curated marketplace of quality products, or become a seller and reach thousands of customers.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button size="lg" asChild>
                  <Link to="/products">
                    <ShoppingBag className="h-5 w-5 mr-2" />
                    Start Shopping
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link to="/seller/onboarding">
                    <Store className="h-5 w-5 mr-2" />
                    Become a Seller
                  </Link>
                </Button>
              </div>
            </div>
            <div className="relative">
              <img
                src="/assets/generated/marketplace-hero.dim_1600x600.png"
                alt="Marketplace Hero"
                className="rounded-2xl shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold">Shop by Category</h2>
            <Button variant="ghost" asChild>
              <Link to="/products">
                View All <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {FEATURED_CATEGORIES.map((category) => (
              <Link
                key={category.name}
                to="/category/$categoryName"
                params={{ categoryName: category.name }}
              >
                <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <div className="text-4xl mb-2">{category.icon}</div>
                    <h3 className="font-semibold">{category.name}</h3>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold">New Arrivals</h2>
            <Button variant="ghost" asChild>
              <Link to="/products">
                View All <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </div>
          {isLoading ? (
            <ProductGridSkeleton />
          ) : featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id.toString()} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              No products available yet. Check back soon!
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Why Shop With Us</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card>
              <CardContent className="p-6 text-center">
                <Shield className="h-12 w-12 mx-auto mb-4 text-amber-600" />
                <h3 className="font-semibold text-xl mb-2">Secure & Trusted</h3>
                <p className="text-muted-foreground">
                  Built on the Internet Computer for maximum security and transparency.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <Store className="h-12 w-12 mx-auto mb-4 text-amber-600" />
                <h3 className="font-semibold text-xl mb-2">Quality Sellers</h3>
                <p className="text-muted-foreground">
                  Curated marketplace with verified sellers and quality products.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <ShoppingBag className="h-12 w-12 mx-auto mb-4 text-amber-600" />
                <h3 className="font-semibold text-xl mb-2">Easy Shopping</h3>
                <p className="text-muted-foreground">
                  Seamless experience with wishlist, reviews, and order tracking.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
