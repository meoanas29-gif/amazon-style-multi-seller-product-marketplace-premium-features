import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Review {
    id: bigint;
    userId: Principal;
    createdAt: Time;
    productId: bigint;
    comment: string;
    rating: bigint;
}
export interface Order {
    id: bigint;
    status: string;
    userId: Principal;
    totalAmount: bigint;
    timestamp: Time;
    shippingAddress: string;
    items: Array<OrderItem>;
}
export type Time = bigint;
export interface OrderItem {
    productId: bigint;
    quantity: bigint;
    priceAtPurchase: bigint;
}
export interface MarketplaceMetrics {
    totalProducts: bigint;
    totalOrders: bigint;
    totalSellers: bigint;
    totalUsers: bigint;
    activeProducts: bigint;
}
export interface StoreProfile {
    id: Principal;
    name: string;
    description: string;
    isActive: boolean;
    sellerId: Principal;
}
export interface Product {
    id: bigint;
    isPublished: boolean;
    storeId: Principal;
    name: string;
    createdAt: Time;
    description: string;
    isActive: boolean;
    stock: bigint;
    imageUrl: string;
    category: string;
    price: bigint;
}
export interface UserProfile {
    id: Principal;
    name: string;
    savedAddresses: Array<string>;
    email: string;
    recentlyViewed: Array<bigint>;
    address: string;
    isSeller: boolean;
    wishlist: Array<bigint>;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addToRecentlyViewed(productId: bigint): Promise<void>;
    addToWishlist(productId: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    becomeSeller(storeName: string, storeDescription: string): Promise<void>;
    createProduct(name: string, description: string, price: bigint, category: string, imageUrl: string, stock: bigint): Promise<bigint>;
    createReview(productId: bigint, rating: bigint, comment: string): Promise<void>;
    disableProduct(productId: bigint): Promise<void>;
    disableSeller(sellerId: Principal): Promise<void>;
    getAllProducts(): Promise<Array<Product>>;
    getAllStores(): Promise<Array<StoreProfile>>;
    getAverageRating(productId: bigint): Promise<number | null>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getMarketplaceMetrics(): Promise<MarketplaceMetrics>;
    getOrder(orderId: bigint): Promise<Order | null>;
    getProduct(productId: bigint): Promise<Product | null>;
    getProductsForStore(storeId: Principal): Promise<Array<Product>>;
    getRecentlyViewed(): Promise<Array<Product>>;
    getReviewsForProduct(productId: bigint): Promise<Array<Review>>;
    getSellerOrders(): Promise<Array<Order>>;
    getStoreProfile(storeId: Principal): Promise<StoreProfile | null>;
    getUserOrders(): Promise<Array<Order>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getWishlist(): Promise<Array<Product>>;
    isCallerAdmin(): Promise<boolean>;
    placeOrder(items: Array<OrderItem>, shippingAddress: string): Promise<bigint>;
    publishProduct(productId: bigint): Promise<void>;
    removeFromWishlist(productId: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchProducts(searchText: string, category: string | null, minPrice: bigint | null, maxPrice: bigint | null, sortBy: string | null): Promise<Array<Product>>;
    unpublishProduct(productId: bigint): Promise<void>;
    updateProduct(productId: bigint, name: string, description: string, price: bigint, category: string, imageUrl: string, stock: bigint): Promise<void>;
    updateStoreProfile(name: string, description: string): Promise<void>;
}
