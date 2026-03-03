import Array "mo:core/Array";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Nat "mo:core/Nat";
import Float "mo:core/Float";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  // Data Models
  public type UserProfile = {
    id : Principal;
    name : Text;
    address : Text;
    email : Text;
    isSeller : Bool;
    savedAddresses : [Text];
    wishlist : [Nat];
    recentlyViewed : [Nat];
  };

  public type StoreProfile = {
    id : Principal;
    sellerId : Principal;
    name : Text;
    description : Text;
    isActive : Bool;
  };

  public type Product = {
    id : Nat;
    storeId : Principal;
    name : Text;
    description : Text;
    price : Nat;
    category : Text;
    imageUrl : Text;
    stock : Nat;
    isPublished : Bool;
    isActive : Bool;
    createdAt : Time.Time;
  };

  public type Review = {
    id : Nat;
    productId : Nat;
    userId : Principal;
    rating : Nat;
    comment : Text;
    createdAt : Time.Time;
  };

  public type OrderItem = {
    productId : Nat;
    quantity : Nat;
    priceAtPurchase : Nat;
  };

  public type Order = {
    id : Nat;
    userId : Principal;
    items : [OrderItem];
    shippingAddress : Text;
    totalAmount : Nat;
    status : Text;
    timestamp : Time.Time;
  };

  public type MarketplaceMetrics = {
    totalUsers : Nat;
    totalSellers : Nat;
    totalProducts : Nat;
    totalOrders : Nat;
    activeProducts : Nat;
  };

  // State
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  var nextProductId = 0;
  var nextOrderId = 0;
  var nextReviewId = 0;

  let userProfiles = Map.empty<Principal, UserProfile>();
  let storeProfiles = Map.empty<Principal, StoreProfile>();
  let products = Map.empty<Nat, Product>();
  let reviews = Map.empty<Nat, Review>();
  let orders = Map.empty<Nat, Order>();
  let userReviews = Map.empty<Principal, Map.Map<Nat, Nat>>(); // userId -> (productId -> reviewId)

  // Required User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    let updatedProfile = {
      profile with id = caller
    };
    userProfiles.add(caller, updatedProfile);
  };

  // Seller Management
  public shared ({ caller }) func becomeSeller(storeName : Text, storeDescription : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can become sellers");
    };

    if (storeProfiles.containsKey(caller)) {
      Runtime.trap("Store already exists for this seller");
    };

    let store : StoreProfile = {
      id = caller;
      sellerId = caller;
      name = storeName;
      description = storeDescription;
      isActive = true;
    };
    storeProfiles.add(caller, store);

    // Update user profile to mark as seller
    switch (userProfiles.get(caller)) {
      case (?profile) {
        let updatedProfile = {
          profile with isSeller = true
        };
        userProfiles.add(caller, updatedProfile);
      };
      case null {
        let newProfile : UserProfile = {
          id = caller;
          name = "";
          address = "";
          email = "";
          isSeller = true;
          savedAddresses = [];
          wishlist = [];
          recentlyViewed = [];
        };
        userProfiles.add(caller, newProfile);
      };
    };
  };

  public shared ({ caller }) func updateStoreProfile(name : Text, description : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update stores");
    };

    switch (storeProfiles.get(caller)) {
      case (?store) {
        let updatedStore = {
          store with
          name = name;
          description = description;
        };
        storeProfiles.add(caller, updatedStore);
      };
      case null {
        Runtime.trap("Store not found for this seller");
      };
    };
  };

  public query ({ caller = _ }) func getStoreProfile(storeId : Principal) : async ?StoreProfile {
    storeProfiles.get(storeId);
  };

  // Product Management
  public shared ({ caller }) func createProduct(name : Text, description : Text, price : Nat, category : Text, imageUrl : Text, stock : Nat) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create products");
    };

    if (not storeProfiles.containsKey(caller)) {
      Runtime.trap("Unauthorized: Must be a seller to create products");
    };

    let id = nextProductId;
    let product : Product = {
      id;
      storeId = caller;
      name;
      description;
      price;
      category;
      imageUrl;
      stock;
      isPublished = false;
      isActive = true;
      createdAt = Time.now();
    };
    products.add(id, product);
    nextProductId += 1;
    id;
  };

  public shared ({ caller }) func updateProduct(productId : Nat, name : Text, description : Text, price : Nat, category : Text, imageUrl : Text, stock : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update products");
    };

    switch (products.get(productId)) {
      case (?product) {
        if (product.storeId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only update your own products");
        };
        let updatedProduct = {
          product with
          name = name;
          description = description;
          price = price;
          category = category;
          imageUrl = imageUrl;
          stock = stock;
        };
        products.add(productId, updatedProduct);
      };
      case null {
        Runtime.trap("Product not found");
      };
    };
  };

  public shared ({ caller }) func publishProduct(productId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can publish products");
    };

    switch (products.get(productId)) {
      case (?product) {
        if (product.storeId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only publish your own products");
        };
        let updatedProduct = {
          product with isPublished = true
        };
        products.add(productId, updatedProduct);
      };
      case null {
        Runtime.trap("Product not found");
      };
    };
  };

  public shared ({ caller }) func unpublishProduct(productId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unpublish products");
    };

    switch (products.get(productId)) {
      case (?product) {
        if (product.storeId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only unpublish your own products");
        };
        let updatedProduct = {
          product with isPublished = false
        };
        products.add(productId, updatedProduct);
      };
      case null {
        Runtime.trap("Product not found");
      };
    };
  };

  public query ({ caller = _ }) func getProduct(productId : Nat) : async ?Product {
    products.get(productId);
  };

  // Order Management
  public shared ({ caller }) func placeOrder(items : [OrderItem], shippingAddress : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can place orders");
    };

    if (items.size() == 0) {
      Runtime.trap("Order must contain at least one item");
    };

    var totalAmount = 0;
    for (item in items.vals()) {
      switch (products.get(item.productId)) {
        case (?product) {
          if (product.stock < item.quantity) {
            Runtime.trap("Insufficient stock for product: " # product.name);
          };
          if (not product.isPublished or not product.isActive) {
            Runtime.trap("Product not available: " # product.name);
          };
          totalAmount += product.price * item.quantity;

          // Update stock
          let updatedProduct = {
            product with stock = product.stock - item.quantity
          };
          products.add(item.productId, updatedProduct);
        };
        case null {
          Runtime.trap("Product not found");
        };
      };
    };

    let order : Order = {
      id = nextOrderId;
      userId = caller;
      items = items;
      shippingAddress = shippingAddress;
      totalAmount = totalAmount;
      status = "pending";
      timestamp = Time.now();
    };
    orders.add(nextOrderId, order);
    nextOrderId += 1;
    order.id;
  };

  public query ({ caller }) func getOrder(orderId : Nat) : async ?Order {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };

    switch (orders.get(orderId)) {
      case (?order) {
        if (order.userId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          // Check if caller is the seller of any item in the order
          var isSeller = false;
          for (item in order.items.vals()) {
            switch (products.get(item.productId)) {
              case (?product) {
                if (product.storeId == caller) {
                  isSeller := true;
                };
              };
              case null {};
            };
          };
          if (not isSeller) {
            Runtime.trap("Unauthorized: Can only view your own orders or orders for your products");
          };
        };
        ?order;
      };
      case null { null };
    };
  };

  public query ({ caller }) func getUserOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };

    let userOrders = orders.values().filter(func(order) { order.userId == caller });
    userOrders.toArray();
  };

  public query ({ caller }) func getSellerOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };

    if (not storeProfiles.containsKey(caller)) {
      Runtime.trap("Unauthorized: Must be a seller to view seller orders");
    };

    let sellerOrders = orders.values().filter(
      func(order) {
        for (item in order.items.vals()) {
          switch (products.get(item.productId)) {
            case (?product) {
              if (product.storeId == caller) {
                return true;
              };
            };
            case null {};
          };
        };
        false;
      }
    );
    sellerOrders.toArray();
  };

  // Review Management
  public shared ({ caller }) func createReview(productId : Nat, rating : Nat, comment : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create reviews");
    };

    if (rating < 1 or rating > 5) {
      Runtime.trap("Rating must be between 1 and 5");
    };

    // Check if product exists
    switch (products.get(productId)) {
      case null {
        Runtime.trap("Product not found");
      };
      case (?_) {
        // Check if user has purchased this product
        var hasPurchased = false;
        for (order in orders.values()) {
          if (order.userId == caller) {
            for (item in order.items.vals()) {
              if (item.productId == productId) {
                hasPurchased := true;
              };
            };
          };
        };

        if (not hasPurchased) {
          Runtime.trap("Unauthorized: Can only review purchased products");
        };

        // Check if user already reviewed this product
        switch (userReviews.get(caller)) {
          case (?userReviewMap) {
            if (userReviewMap.containsKey(productId)) {
              Runtime.trap("Already reviewed this product");
            };
          };
          case null {};
        };

        let review : Review = {
          id = nextReviewId;
          productId;
          userId = caller;
          rating;
          comment;
          createdAt = Time.now();
        };
        reviews.add(nextReviewId, review);

        // Track user review
        let userReviewMap = switch (userReviews.get(caller)) {
          case (?map) { map };
          case null { Map.empty<Nat, Nat>() };
        };
        userReviewMap.add(productId, nextReviewId);
        userReviews.add(caller, userReviewMap);

        nextReviewId += 1;
      };
    };
  };

  public query ({ caller = _ }) func getReviewsForProduct(productId : Nat) : async [Review] {
    let productReviews = reviews.values().filter(func(review) { review.productId == productId });
    productReviews.toArray();
  };

  public query ({ caller = _ }) func getAverageRating(productId : Nat) : async ?Float {
    let productReviews = reviews.values().filter(func(review) { review.productId == productId }).toArray();
    if (productReviews.size() == 0) {
      return null;
    };

    var sum = 0;
    for (review in productReviews.vals()) {
      sum += review.rating;
    };

    let average = sum.toFloat() / productReviews.size().toFloat();
    ?average;
  };

  // Product Discovery
  public query ({ caller = _ }) func searchProducts(searchText : Text, category : ?Text, minPrice : ?Nat, maxPrice : ?Nat, sortBy : ?Text) : async [Product] {
    let filtered = products.values().filter(
      func(product) {
        if (not product.isPublished or not product.isActive) {
          return false;
        };

        let matchesText = if (searchText == "") {
          true;
        } else {
          product.name.contains(#text searchText) or product.description.contains(#text searchText);
        };

        let matchesCategory = switch (category) {
          case (null) { true };
          case (?cat) { product.category == cat };
        };

        let matchesMinPrice = switch (minPrice) {
          case (null) { true };
          case (?min) { product.price >= min };
        };

        let matchesMaxPrice = switch (maxPrice) {
          case (null) { true };
          case (?max) { product.price <= max };
        };

        matchesText and matchesCategory and matchesMinPrice and matchesMaxPrice;
      }
    ).toArray();

    // Sort results
    let sorted = switch (sortBy) {
      case (?"price_asc") {
        filtered.sort(func(a : Product, b : Product) : Order.Order {
          if (a.price < b.price) { #less } else if (a.price > b.price) { #greater } else { #equal };
        });
      };
      case (?"price_desc") {
        filtered.sort(func(a : Product, b : Product) : Order.Order {
          if (a.price > b.price) { #less } else if (a.price < b.price) { #greater } else { #equal };
        });
      };
      case (?"newest") {
        filtered.sort(func(a : Product, b : Product) : Order.Order {
          if (a.createdAt > b.createdAt) { #less } else if (a.createdAt < b.createdAt) { #greater } else { #equal };
        });
      };
      case _ { filtered };
    };

    sorted;
  };

  public query ({ caller }) func getProductsForStore(storeId : Principal) : async [Product] {
    let storeProducts = products.values().filter(
      func(product) {
        product.storeId == storeId and (product.isPublished or storeId == caller or AccessControl.isAdmin(accessControlState, caller));
      }
    );
    storeProducts.toArray();
  };

  // Wishlist Management
  public shared ({ caller }) func addToWishlist(productId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can manage wishlist");
    };

    switch (userProfiles.get(caller)) {
      case (?profile) {
        if (profile.wishlist.find(func(id : Nat) : Bool { id == productId }) != null) {
          Runtime.trap("Product already in wishlist");
        };
        let updatedWishlist = profile.wishlist.concat([productId]);
        let updatedProfile = {
          profile with wishlist = updatedWishlist
        };
        userProfiles.add(caller, updatedProfile);
      };
      case null {
        Runtime.trap("User profile not found");
      };
    };
  };

  public shared ({ caller }) func removeFromWishlist(productId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can manage wishlist");
    };

    switch (userProfiles.get(caller)) {
      case (?profile) {
        let updatedWishlist = profile.wishlist.filter(func(id : Nat) : Bool { id != productId });
        let updatedProfile = {
          profile with wishlist = updatedWishlist
        };
        userProfiles.add(caller, updatedProfile);
      };
      case null {
        Runtime.trap("User profile not found");
      };
    };
  };

  public query ({ caller }) func getWishlist() : async [Product] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view wishlist");
    };

    switch (userProfiles.get(caller)) {
      case (?profile) {
        let wishlistProducts = profile.wishlist.filterMap(
          func(productId) {
            products.get(productId);
          }
        );
        wishlistProducts;
      };
      case null { [] };
    };
  };

  // Recently Viewed
  public shared ({ caller }) func addToRecentlyViewed(productId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      return; // Silently fail for guests
    };

    switch (userProfiles.get(caller)) {
      case (?profile) {
        let filtered = profile.recentlyViewed.filter(func(id : Nat) : Bool { id != productId });
        let updated = [productId].concat(filtered);
        let limited = if (updated.size() > 20) {
          Array.tabulate(20, func(i) { if (i < updated.size()) { updated[i] } else { 0 } });
        } else {
          updated;
        };
        let updatedProfile = {
          profile with recentlyViewed = limited
        };
        userProfiles.add(caller, updatedProfile);
      };
      case null {};
    };
  };

  public query ({ caller }) func getRecentlyViewed() : async [Product] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      return [];
    };

    switch (userProfiles.get(caller)) {
      case (?profile) {
        let recentProducts = profile.recentlyViewed.filterMap(
          func(productId) {
            products.get(productId);
          }
        );
        recentProducts;
      };
      case null { [] };
    };
  };

  // Admin Functions
  public shared ({ caller }) func disableProduct(productId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can disable products");
    };

    switch (products.get(productId)) {
      case (?product) {
        let updatedProduct = {
          product with isActive = false
        };
        products.add(productId, updatedProduct);
      };
      case null {
        Runtime.trap("Product not found");
      };
    };
  };

  public shared ({ caller }) func disableSeller(sellerId : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can disable sellers");
    };

    switch (storeProfiles.get(sellerId)) {
      case (?store) {
        let updatedStore = {
          store with isActive = false
        };
        storeProfiles.add(sellerId, updatedStore);
      };
      case null {
        Runtime.trap("Store not found");
      };
    };
  };

  public query ({ caller }) func getMarketplaceMetrics() : async MarketplaceMetrics {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view metrics");
    };

    let totalUsers = userProfiles.size();
    let totalSellers = storeProfiles.size();
    let totalProducts = products.size();
    let totalOrders = orders.size();
    let activeProducts = products.values().filter(func(p) { p.isActive and p.isPublished }).toArray().size();

    {
      totalUsers;
      totalSellers;
      totalProducts;
      totalOrders;
      activeProducts;
    };
  };

  public query ({ caller }) func getAllProducts() : async [Product] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all products");
    };

    products.values().toArray();
  };

  public query ({ caller }) func getAllStores() : async [StoreProfile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all stores");
    };

    storeProfiles.values().toArray();
  };
};
