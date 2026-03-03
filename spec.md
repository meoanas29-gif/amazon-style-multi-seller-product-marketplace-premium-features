# Specification

## Summary
**Goal:** Build a premium, Amazon-style multi-seller marketplace with public browsing, buyer/seller experiences, Internet Identity auth, and a single-actor Motoko backend.

**Planned changes:**
- Create responsive marketplace UI for public browsing: home, categories, product listing, and product details with a header containing search, category access, cart, and account navigation.
- Implement Internet Identity sign-in/sign-out, display the signed-in principal, and show role-aware navigation (buyer vs seller, including seller dashboard access).
- Add a single Motoko actor data layer and APIs for user profiles (buyer/seller), seller store profiles, products (with image URL/reference fields), inventory, orders, and reviews/ratings with ownership/authorization.
- Build seller dashboard UX: become-a-seller onboarding, store profile editor, product CRUD with publish/unpublish, inventory/price management, and seller order management with fulfillment status updates.
- Build buyer shopping flow: cart, checkout with shipping address, order placement, order history, and order details.
- Add product discovery: keyword search, category + price filtering, sorting (relevance/newest/price), and pagination or infinite loading backed by backend queries.
- Add reviews/ratings: show average rating and reviews, allow reviews only for purchasers, and enforce one review per buyer per product.
- Add premium conveniences: wishlist/favorites, recently viewed products, and saved addresses per user.
- Apply a coherent “premium” visual theme (avoiding blue/purple as primary colors) across typography, spacing, and component styling.
- Add UX states: skeleton loading, empty states, error toasts/alerts, form validation, and safe optimistic updates using React Query.
- Add an admin-only area for the controller/admin principal: review reported content, disable products/sellers, and show basic marketplace metrics (counts).
- Add and use generated static branded assets stored under `frontend/public/assets/generated` (logo, hero banner, category icons, empty-state illustrations) referenced in the UI.

**User-visible outcome:** Users can browse products publicly, sign in with Internet Identity, shop (cart/checkout/orders), and use premium features (wishlist/recently viewed/saved addresses); sellers can onboard and manage their store/products/inventory/orders; admins can access a restricted dashboard to manage marketplace moderation and view metrics, all within a consistently themed UI.
