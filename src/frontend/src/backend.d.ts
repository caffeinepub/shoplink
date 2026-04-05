import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Product {
    id: bigint;
    name: string;
    priceListings: Array<PriceListing>;
    description: string;
    imageUrl: string;
    category: Category;
    rating: number;
}
export interface ProductSummary {
    id: bigint;
    name: string;
    highestDiscount: number;
    imageUrl: string;
    category: Category;
    rating: number;
    lowestPrice: number;
}
export interface CategorySummary {
    averagePrice: number;
    productCount: bigint;
    category: Category;
}
export interface Deal {
    originalPrice: number;
    discountPercent: number;
    platform: Platform;
    newPrice: number;
    product: Product;
}
export interface PlatformPriceSummary {
    averagePrice: number;
    platform: Platform;
}
export interface PriceListing {
    originalPrice: number;
    productUrl: string;
    discountPercent: number;
    platform: Platform;
    price: number;
}
export interface UserProfile {
    name: string;
}
export enum Category {
    home = "home",
    beauty = "beauty",
    books = "books",
    sports = "sports",
    fashion = "fashion",
    electronics = "electronics"
}
export enum Platform {
    flipkart = "flipkart",
    amazon = "amazon",
    meesho = "meesho"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addProduct(product: Product): Promise<void>;
    addToWishlist(productId: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAllCategories(): Promise<Array<Category>>;
    getAllPlatforms(): Promise<Array<Platform>>;
    getAllProducts(): Promise<Array<Product>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCategorySummary(category: Category): Promise<CategorySummary>;
    getDeals(): Promise<Array<Deal>>;
    getPlatformPriceSummary(platform: Platform): Promise<PlatformPriceSummary>;
    getProduct(id: bigint): Promise<Product>;
    getProductSummary(id: bigint): Promise<ProductSummary>;
    getProductsByCategory(category: Category): Promise<Array<Product>>;
    getProductsByPlatform(platform: Platform): Promise<Array<Product>>;
    getProductsByRating(): Promise<Array<Product>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getWishlist(): Promise<Array<Product>>;
    isCallerAdmin(): Promise<boolean>;
    removeFromWishlist(productId: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchProducts(keyword: string): Promise<Array<Product>>;
}
