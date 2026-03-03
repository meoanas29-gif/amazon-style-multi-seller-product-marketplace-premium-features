import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { UserProfile, Product, Order, Review, StoreProfile, MarketplaceMetrics, OrderItem } from '../backend';
import { Principal } from '@dfinity/principal';

// Query Keys
export const queryKeys = {
  currentUserProfile: ['currentUserProfile'],
  userProfile: (userId: Principal) => ['userProfile', userId.toString()],
  isAdmin: ['isAdmin'],
  product: (id: bigint) => ['product', id.toString()],
  allProducts: ['allProducts'],
  searchProducts: (params: any) => ['searchProducts', params],
  storeProducts: (storeId: Principal) => ['storeProducts', storeId.toString()],
  storeProfile: (storeId: Principal) => ['storeProfile', storeId.toString()],
  wishlist: ['wishlist'],
  recentlyViewed: ['recentlyViewed'],
  userOrders: ['userOrders'],
  order: (id: bigint) => ['order', id.toString()],
  sellerOrders: ['sellerOrders'],
  reviews: (productId: bigint) => ['reviews', productId.toString()],
  averageRating: (productId: bigint) => ['averageRating', productId.toString()],
  marketplaceMetrics: ['marketplaceMetrics'],
  allStores: ['allStores'],
};

// User Profile Hooks
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: queryKeys.currentUserProfile,
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.currentUserProfile });
    },
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<boolean>({
    queryKey: queryKeys.isAdmin,
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !actorFetching,
  });
}

// Product Hooks
export function useGetProduct(productId: bigint) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Product | null>({
    queryKey: queryKeys.product(productId),
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getProduct(productId);
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useSearchProducts(params: {
  searchText: string;
  category: string | null;
  minPrice: bigint | null;
  maxPrice: bigint | null;
  sortBy: string | null;
}) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Product[]>({
    queryKey: queryKeys.searchProducts(params),
    queryFn: async () => {
      if (!actor) return [];
      return actor.searchProducts(
        params.searchText,
        params.category,
        params.minPrice,
        params.maxPrice,
        params.sortBy
      );
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetProductsForStore(storeId: Principal) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Product[]>({
    queryKey: queryKeys.storeProducts(storeId),
    queryFn: async () => {
      if (!actor) return [];
      return actor.getProductsForStore(storeId);
    },
    enabled: !!actor && !actorFetching,
  });
}

// Seller Hooks
export function useBecomeSeller() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ storeName, storeDescription }: { storeName: string; storeDescription: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.becomeSeller(storeName, storeDescription);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.currentUserProfile });
    },
  });
}

export function useGetStoreProfile(storeId: Principal | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<StoreProfile | null>({
    queryKey: storeId ? queryKeys.storeProfile(storeId) : ['storeProfile', 'null'],
    queryFn: async () => {
      if (!actor || !storeId) return null;
      return actor.getStoreProfile(storeId);
    },
    enabled: !!actor && !actorFetching && !!storeId,
  });
}

export function useUpdateStoreProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ name, description }: { name: string; description: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateStoreProfile(name, description);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['storeProfile'] });
    },
  });
}

export function useCreateProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      name: string;
      description: string;
      price: bigint;
      category: string;
      imageUrl: string;
      stock: bigint;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createProduct(
        params.name,
        params.description,
        params.price,
        params.category,
        params.imageUrl,
        params.stock
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['storeProducts'] });
    },
  });
}

export function useUpdateProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      productId: bigint;
      name: string;
      description: string;
      price: bigint;
      category: string;
      imageUrl: string;
      stock: bigint;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateProduct(
        params.productId,
        params.name,
        params.description,
        params.price,
        params.category,
        params.imageUrl,
        params.stock
      );
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.product(variables.productId) });
      queryClient.invalidateQueries({ queryKey: ['storeProducts'] });
    },
  });
}

export function usePublishProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (productId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.publishProduct(productId);
    },
    onSuccess: (_, productId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.product(productId) });
      queryClient.invalidateQueries({ queryKey: ['storeProducts'] });
    },
  });
}

export function useUnpublishProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (productId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.unpublishProduct(productId);
    },
    onSuccess: (_, productId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.product(productId) });
      queryClient.invalidateQueries({ queryKey: ['storeProducts'] });
    },
  });
}

// Wishlist Hooks
export function useGetWishlist() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Product[]>({
    queryKey: queryKeys.wishlist,
    queryFn: async () => {
      if (!actor) return [];
      return actor.getWishlist();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useAddToWishlist() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (productId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addToWishlist(productId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.wishlist });
      queryClient.invalidateQueries({ queryKey: queryKeys.currentUserProfile });
    },
  });
}

export function useRemoveFromWishlist() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (productId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.removeFromWishlist(productId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.wishlist });
      queryClient.invalidateQueries({ queryKey: queryKeys.currentUserProfile });
    },
  });
}

// Recently Viewed Hooks
export function useGetRecentlyViewed() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Product[]>({
    queryKey: queryKeys.recentlyViewed,
    queryFn: async () => {
      if (!actor) return [];
      return actor.getRecentlyViewed();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useAddToRecentlyViewed() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (productId: bigint) => {
      if (!actor) return;
      return actor.addToRecentlyViewed(productId);
    },
  });
}

// Order Hooks
export function usePlaceOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ items, shippingAddress }: { items: OrderItem[]; shippingAddress: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.placeOrder(items, shippingAddress);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.userOrders });
      queryClient.invalidateQueries({ queryKey: ['allProducts'] });
    },
  });
}

export function useGetUserOrders() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Order[]>({
    queryKey: queryKeys.userOrders,
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserOrders();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetOrder(orderId: bigint) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Order | null>({
    queryKey: queryKeys.order(orderId),
    queryFn: async () => {
      if (!actor) return null;
      return actor.getOrder(orderId);
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetSellerOrders() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Order[]>({
    queryKey: queryKeys.sellerOrders,
    queryFn: async () => {
      if (!actor) return [];
      return actor.getSellerOrders();
    },
    enabled: !!actor && !actorFetching,
  });
}

// Review Hooks
export function useGetReviewsForProduct(productId: bigint) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Review[]>({
    queryKey: queryKeys.reviews(productId),
    queryFn: async () => {
      if (!actor) return [];
      return actor.getReviewsForProduct(productId);
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetAverageRating(productId: bigint) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<number | null>({
    queryKey: queryKeys.averageRating(productId),
    queryFn: async () => {
      if (!actor) return null;
      return actor.getAverageRating(productId);
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useCreateReview() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ productId, rating, comment }: { productId: bigint; rating: bigint; comment: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createReview(productId, rating, comment);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.reviews(variables.productId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.averageRating(variables.productId) });
    },
  });
}

// Admin Hooks
export function useGetMarketplaceMetrics() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<MarketplaceMetrics>({
    queryKey: queryKeys.marketplaceMetrics,
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getMarketplaceMetrics();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetAllProducts() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Product[]>({
    queryKey: queryKeys.allProducts,
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllProducts();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetAllStores() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<StoreProfile[]>({
    queryKey: queryKeys.allStores,
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllStores();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useDisableProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (productId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.disableProduct(productId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.allProducts });
    },
  });
}

export function useDisableSeller() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (sellerId: Principal) => {
      if (!actor) throw new Error('Actor not available');
      return actor.disableSeller(sellerId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.allStores });
    },
  });
}
