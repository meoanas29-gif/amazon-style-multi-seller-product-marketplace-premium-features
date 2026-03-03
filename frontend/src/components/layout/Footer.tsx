import { Heart } from 'lucide-react';
import { Link } from '@tanstack/react-router';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const appIdentifier = encodeURIComponent(window.location.hostname || 'marketplace-app');

  return (
    <footer className="border-t bg-muted/30 mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-semibold mb-3">Shop</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/products" className="hover:text-foreground transition-colors">All Products</Link></li>
              <li><Link to="/category/$categoryName" params={{ categoryName: 'Electronics' }} className="hover:text-foreground transition-colors">Electronics</Link></li>
              <li><Link to="/category/$categoryName" params={{ categoryName: 'Fashion' }} className="hover:text-foreground transition-colors">Fashion</Link></li>
              <li><Link to="/category/$categoryName" params={{ categoryName: 'Home' }} className="hover:text-foreground transition-colors">Home & Garden</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-3">Account</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/orders" className="hover:text-foreground transition-colors">My Orders</Link></li>
              <li><Link to="/wishlist" className="hover:text-foreground transition-colors">Wishlist</Link></li>
              <li><Link to="/account" className="hover:text-foreground transition-colors">Settings</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-3">Sell</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/seller/onboarding" className="hover:text-foreground transition-colors">Become a Seller</Link></li>
              <li><Link to="/seller" className="hover:text-foreground transition-colors">Seller Dashboard</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-3">About</h3>
            <p className="text-sm text-muted-foreground">
              A premium multi-seller marketplace built on the Internet Computer.
            </p>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
          <p>© {currentYear} Marketplace. All rights reserved.</p>
          <p className="mt-2 flex items-center justify-center gap-1">
            Built with <Heart className="h-3 w-3 fill-current text-amber-600" /> using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${appIdentifier}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
