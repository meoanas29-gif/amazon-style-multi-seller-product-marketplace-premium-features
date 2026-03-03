import { RouterProvider, createRouter, createRoute, createRootRoute, Outlet } from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import AppLayout from './components/layout/AppLayout';
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import CategoryPage from './pages/CategoryPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrdersPage from './pages/orders/OrdersPage';
import OrderDetailsPage from './pages/orders/OrderDetailsPage';
import WishlistPage from './pages/WishlistPage';
import RecentlyViewedPage from './pages/RecentlyViewedPage';
import AccountPage from './pages/AccountPage';
import SellerDashboardPage from './pages/seller/SellerDashboardPage';
import SellerOnboardingPage from './pages/seller/SellerOnboardingPage';
import SellerProductsPage from './pages/seller/SellerProductsPage';
import SellerOrdersPage from './pages/seller/SellerOrdersPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import { SellerOnly } from './components/guards/SellerOnly';
import { AdminOnly } from './components/guards/AdminOnly';
import { CartProvider } from './state/cart/CartContext';
import { Toaster } from '@/components/ui/sonner';

const rootRoute = createRootRoute({
  component: () => (
    <AppLayout>
      <Outlet />
    </AppLayout>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
});

const productsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/products',
  component: ProductsPage,
});

const productDetailsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/products/$productId',
  component: ProductDetailsPage,
});

const categoryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/category/$categoryName',
  component: CategoryPage,
});

const cartRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/cart',
  component: CartPage,
});

const checkoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/checkout',
  component: CheckoutPage,
});

const ordersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/orders',
  component: OrdersPage,
});

const orderDetailsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/orders/$orderId',
  component: OrderDetailsPage,
});

const wishlistRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/wishlist',
  component: WishlistPage,
});

const recentlyViewedRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/recently-viewed',
  component: RecentlyViewedPage,
});

const accountRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/account',
  component: AccountPage,
});

const sellerDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/seller',
  component: () => (
    <SellerOnly>
      <SellerDashboardPage />
    </SellerOnly>
  ),
});

const sellerOnboardingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/seller/onboarding',
  component: SellerOnboardingPage,
});

const sellerProductsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/seller/products',
  component: () => (
    <SellerOnly>
      <SellerProductsPage />
    </SellerOnly>
  ),
});

const sellerOrdersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/seller/orders',
  component: () => (
    <SellerOnly>
      <SellerOrdersPage />
    </SellerOnly>
  ),
});

const adminDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin',
  component: () => (
    <AdminOnly>
      <AdminDashboardPage />
    </AdminOnly>
  ),
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  productsRoute,
  productDetailsRoute,
  categoryRoute,
  cartRoute,
  checkoutRoute,
  ordersRoute,
  orderDetailsRoute,
  wishlistRoute,
  recentlyViewedRoute,
  accountRoute,
  sellerDashboardRoute,
  sellerOnboardingRoute,
  sellerProductsRoute,
  sellerOrdersRoute,
  adminDashboardRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <CartProvider>
        <RouterProvider router={router} />
        <Toaster />
      </CartProvider>
    </ThemeProvider>
  );
}
