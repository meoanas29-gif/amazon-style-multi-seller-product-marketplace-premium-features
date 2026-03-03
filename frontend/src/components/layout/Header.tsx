import { Link, useNavigate } from '@tanstack/react-router';
import { ShoppingCart, Search, Menu, Heart, Clock, User, Store, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';
import { useCart } from '../../state/cart/CartContext';
import AuthMenu from '../auth/AuthMenu';
import CategoryMenu from '../categories/CategoryMenu';
import BrandLogo from '../branding/BrandLogo';
import { useGetCallerUserProfile, useIsCallerAdmin } from '../../hooks/useQueries';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';

export default function Header() {
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { totalItems } = useCart();
  const { identity } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: isAdmin } = useIsCallerAdmin();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate({ to: '/products', search: { q: searchQuery } });
      setMobileMenuOpen(false);
    }
  };

  const isSeller = userProfile?.isSeller || false;
  const isAuthenticated = !!identity;

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <BrandLogo className="h-10 w-auto" />
          </Link>

          {/* Desktop Search */}
          <form onSubmit={handleSearch} className="hidden flex-1 max-w-xl md:flex">
            <div className="relative w-full">
              <Input
                type="search"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
              <Button
                type="submit"
                size="icon"
                variant="ghost"
                className="absolute right-0 top-0 h-full"
              >
                <Search className="h-4 w-4" />
              </Button>
            </div>
          </form>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-2">
            <CategoryMenu />
            
            {isAuthenticated && (
              <>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/wishlist">
                    <Heart className="h-4 w-4 mr-2" />
                    Wishlist
                  </Link>
                </Button>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/recently-viewed">
                    <Clock className="h-4 w-4 mr-2" />
                    Recent
                  </Link>
                </Button>
              </>
            )}

            {isSeller && (
              <Button variant="ghost" size="sm" asChild>
                <Link to="/seller">
                  <Store className="h-4 w-4 mr-2" />
                  Seller
                </Link>
              </Button>
            )}

            {isAdmin && (
              <Button variant="ghost" size="sm" asChild>
                <Link to="/admin">
                  <Shield className="h-4 w-4 mr-2" />
                  Admin
                </Link>
              </Button>
            )}

            <Button variant="ghost" size="sm" className="relative" asChild>
              <Link to="/cart">
                <ShoppingCart className="h-4 w-4" />
                {totalItems > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs">
                    {totalItems}
                  </Badge>
                )}
              </Link>
            </Button>

            <AuthMenu />
          </nav>

          {/* Mobile Menu */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80">
              <div className="flex flex-col gap-4 mt-8">
                <form onSubmit={handleSearch}>
                  <div className="relative">
                    <Input
                      type="search"
                      placeholder="Search products..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pr-10"
                    />
                    <Button
                      type="submit"
                      size="icon"
                      variant="ghost"
                      className="absolute right-0 top-0 h-full"
                    >
                      <Search className="h-4 w-4" />
                    </Button>
                  </div>
                </form>

                <div className="flex flex-col gap-2">
                  <CategoryMenu mobile />
                  
                  {isAuthenticated && (
                    <>
                      <Button variant="ghost" className="justify-start" asChild onClick={() => setMobileMenuOpen(false)}>
                        <Link to="/wishlist">
                          <Heart className="h-4 w-4 mr-2" />
                          Wishlist
                        </Link>
                      </Button>
                      <Button variant="ghost" className="justify-start" asChild onClick={() => setMobileMenuOpen(false)}>
                        <Link to="/recently-viewed">
                          <Clock className="h-4 w-4 mr-2" />
                          Recently Viewed
                        </Link>
                      </Button>
                    </>
                  )}

                  {isSeller && (
                    <Button variant="ghost" className="justify-start" asChild onClick={() => setMobileMenuOpen(false)}>
                      <Link to="/seller">
                        <Store className="h-4 w-4 mr-2" />
                        Seller Dashboard
                      </Link>
                    </Button>
                  )}

                  {isAdmin && (
                    <Button variant="ghost" className="justify-start" asChild onClick={() => setMobileMenuOpen(false)}>
                      <Link to="/admin">
                        <Shield className="h-4 w-4 mr-2" />
                        Admin
                      </Link>
                    </Button>
                  )}

                  <Button variant="ghost" className="justify-start relative" asChild onClick={() => setMobileMenuOpen(false)}>
                    <Link to="/cart">
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      Cart
                      {totalItems > 0 && (
                        <Badge className="ml-auto">{totalItems}</Badge>
                      )}
                    </Link>
                  </Button>

                  <Button variant="ghost" className="justify-start" asChild onClick={() => setMobileMenuOpen(false)}>
                    <Link to="/account">
                      <User className="h-4 w-4 mr-2" />
                      Account
                    </Link>
                  </Button>
                </div>

                <div className="pt-4 border-t">
                  <AuthMenu mobile onAction={() => setMobileMenuOpen(false)} />
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
