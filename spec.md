# ShopLink – All-in-One Shopping & Payment App

## Current State
New project. Empty backend and default React frontend scaffolding.

## Requested Changes (Diff)

### Add
- Product catalog with mock data from Flipkart, Meesho, Amazon
- Price comparison: same product listed across platforms with prices
- Product detail page with platform badges and buy links
- Wishlist / Favorites: logged-in users can save products
- Deals & Offers section: highlighted discount products
- Search and filter by category, platform, price range
- Bottom navigation: Home, Search, Deals, Wishlist, Profile
- User login via Internet Identity (authorization component)
- User profile page

### Modify
- Backend: add product types, wishlist management per user
- Frontend: full mobile-first SPA with all screens

### Remove
- Default placeholder UI

## Implementation Plan
1. Backend: Define Product type, Category, Platform enum. Store sample products. Wishlist operations per user (add, remove, get). Get products by category/platform. Get deals.
2. Frontend: Home feed with featured deals and category pills. Product cards with platform badges and prices. Price comparison view. Wishlist screen. Deals screen. Profile/login screen. Bottom nav.
