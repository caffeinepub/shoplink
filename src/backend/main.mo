import List "mo:core/List";
import Map "mo:core/Map";
import Set "mo:core/Set";
import Iter "mo:core/Iter";
import Text "mo:core/Text";
import Float "mo:core/Float";
import Nat "mo:core/Nat";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  public type Category = {
    #electronics;
    #fashion;
    #home;
    #beauty;
    #sports;
    #books;
  };

  module Category {
    public func toText(category : Category) : Text {
      switch (category) {
        case (#electronics) { "electronics" };
        case (#fashion) { "fashion" };
        case (#home) { "home" };
        case (#beauty) { "beauty" };
        case (#sports) { "sports" };
        case (#books) { "books" };
      };
    };

    public func compare(a : Category, b : Category) : Order.Order {
      toText(a).compare(toText(b));
    };
  };

  public type Platform = {
    #flipkart;
    #meesho;
    #amazon;
  };

  module Platform {
    public func toText(platform : Platform) : Text {
      switch (platform) {
        case (#flipkart) { "Flipkart" };
        case (#meesho) { "Meesho" };
        case (#amazon) { "Amazon" };
      };
    };

    public func compare(a : Platform, b : Platform) : Order.Order {
      toText(a).compare(toText(b));
    };
  };

  public type PriceListing = {
    platform : Platform;
    price : Float;
    originalPrice : Float;
    discountPercent : Float;
    productUrl : Text;
  };

  module PriceListing {
    public func compareByPrice(a : PriceListing, b : PriceListing) : Order.Order {
      let diff = a.price - b.price;
      if (diff > 0) { #greater } else if (diff < 0) { #less } else { #equal };
    };
  };

  public type Product = {
    id : Nat;
    name : Text;
    category : Category;
    description : Text;
    imageUrl : Text;
    rating : Float;
    priceListings : [PriceListing];
  };

  module Product {
    public func compareById(a : Product, b : Product) : Order.Order {
      Nat.compare(a.id, b.id);
    };

    public func compareByRating(a : Product, b : Product) : Order.Order {
      Float.compare(b.rating, a.rating);
    };

    public func compareByCategory(a : Product, b : Product) : Order.Order {
      Category.compare(a.category, b.category);
    };
  };

  public type PlatformPriceSummary = {
    platform : Platform;
    averagePrice : Float;
  };

  public type CategorySummary = {
    category : Category;
    productCount : Nat;
    averagePrice : Float;
  };

  public type Deal = {
    product : Product;
    discountPercent : Float;
    newPrice : Float;
    originalPrice : Float;
    platform : Platform;
  };

  public type ProductSummary = {
    id : Nat;
    name : Text;
    category : Category;
    rating : Float;
    lowestPrice : Float;
    highestDiscount : Float;
    imageUrl : Text;
  };

  public type UserProfile = {
    name : Text;
  };

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  let productIdGenerator = Map.empty<Nat, ()>();
  let products = Map.empty<Nat, Product>();
  let wishlists = Map.empty<Principal, Set.Set<Nat>>();
  let categoryCounts = Map.empty<Category, Nat>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  func generateProductId() : Nat {
    let keys = productIdGenerator.keys().toArray();
    var currentMaxId : Nat = 0;
    for (id in keys.values()) {
      if (id > currentMaxId) {
        currentMaxId := id;
      };
    };
    let newId = currentMaxId + 1;
    productIdGenerator.add(newId, ());
    newId;
  };

  func updateCategoryCount(category : Category) {
    switch (categoryCounts.get(category)) {
      case (?count) {
        categoryCounts.add(category, count + 1);
      };
      case (null) {
        categoryCounts.add(category, 1);
      };
    };
  };

  public shared ({ caller }) func addProduct(product : Product) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add products");
    };
    let newId = generateProductId();
    let newProduct : Product = { product with id = newId };
    products.add(newId, newProduct);
    updateCategoryCount(product.category);
  };

  public query ({ caller }) func getProduct(id : Nat) : async Product {
    switch (products.get(id)) {
      case (?product) {
        product;
      };
      case (null) {
        Runtime.trap("Product not found");
      };
    };
  };

  public query (_) func getAllProducts() : async [Product] {
    products.values().toArray().sort(Product.compareById);
  };

  public query (_) func getProductsByCategory(category : Category) : async [Product] {
    let filteredProducts = products.values().toArray().filter(func(product) { product.category == category });
    filteredProducts.sort(Product.compareById);
  };

  public query (_) func getProductsByPlatform(platform : Platform) : async [Product] {
    let filteredProducts = products.values().toArray().filter(
      func(product) {
        product.priceListings.values().toArray().any(
          func(listing) { listing.platform == platform }
        );
      }
    );
    filteredProducts.sort(Product.compareById);
  };

  public query (_) func searchProducts(keyword : Text) : async [Product] {
    let lowerKeyword = keyword.toLower();
    let filteredProducts = products.values().toArray().filter(
      func(product) {
        let lowerName = product.name.toLower();
        let lowerCategory = Category.toText(product.category).toLower();
        lowerName.contains(#text lowerKeyword) or lowerCategory.contains(#text lowerKeyword);
      }
    );
    filteredProducts.sort(Product.compareById);
  };

  public query (_) func getDeals() : async [Deal] {
    let deals = List.empty<Deal>();
    let productsArray = products.values().toArray();
    for (product in productsArray.values()) {
      for (listing in product.priceListings.values()) {
        if (listing.discountPercent > 20.0) {
          let deal : Deal = {
            product;
            discountPercent = listing.discountPercent;
            newPrice = listing.price;
            originalPrice = listing.originalPrice;
            platform = listing.platform;
          };
          deals.add(deal);
        };
      };
    };
    deals.toArray();
  };

  public shared ({ caller }) func addToWishlist(productId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can manage wishlist");
    };

    if (not products.containsKey(productId)) {
      Runtime.trap("Product not found");
    };

    let currentWishlist = switch (wishlists.get(caller)) {
      case (null) { Set.empty<Nat>() };
      case (?wishlist) { wishlist };
    };

    let updatedWishlist = Set.fromArray<Nat>(currentWishlist.toArray().concat([productId]));
    wishlists.add(caller, updatedWishlist);
  };

  public shared ({ caller }) func removeFromWishlist(productId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can manage wishlist");
    };

    switch (wishlists.get(caller)) {
      case (null) {
        Runtime.trap("Wishlist not found");
      };
      case (?wishlist) {
        if (wishlist.isEmpty()) {
          Runtime.trap("Product not in wishlist");
        };
        let filteredItems = wishlist.toArray().filter(func(id) { id != productId });
        let updatedWishlist = Set.fromArray<Nat>(filteredItems);
        wishlists.add(caller, updatedWishlist);
      };
    };
  };

  public query ({ caller }) func getWishlist() : async [Product] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view wishlist");
    };

    switch (wishlists.get(caller)) {
      case (null) {
        [];
      };
      case (?wishlist) {
        let productsArray = wishlist.toArray().map(
          func(id) {
            switch (products.get(id)) {
              case (?product) { ?product };
              case (null) { null };
            };
          }
        );
        productsArray.filterMap(func(x) { x });
      };
    };
  };

  public query (_) func getProductSummary(id : Nat) : async ProductSummary {
    switch (products.get(id)) {
      case (?product) {
        let lowestPrice = product.priceListings.values().toArray().foldLeft(
          product.priceListings[0].price,
          func(min, listing) {
            if (listing.price < min) {
              listing.price;
            } else { min };
          },
        );

        let highestDiscount = product.priceListings.values().toArray().foldLeft(
          product.priceListings[0].discountPercent,
          func(max, listing) {
            if (listing.discountPercent > max) {
              listing.discountPercent;
            } else { max };
          },
        );

        {
          id;
          name = product.name;
          category = product.category;
          rating = product.rating;
          lowestPrice;
          highestDiscount;
          imageUrl = product.imageUrl;
        };
      };
      case (null) {
        Runtime.trap("Product not found");
      };
    };
  };

  public query (_) func getCategorySummary(category : Category) : async CategorySummary {
    let totalProducts = products.values().toArray().filter(
      func(product) { product.category == category }
    ).size();

    var totalPrice = 0.0;
    for (product in products.values()) {
      for (listing in product.priceListings.values()) {
        totalPrice := totalPrice + listing.price;
      };
    };

    {
      category;
      productCount = totalProducts;
      averagePrice = if (totalProducts > 0) {
        totalPrice / totalProducts.toFloat();
      } else { 0.0 };
    };
  };

  public query (_) func getPlatformPriceSummary(platform : Platform) : async PlatformPriceSummary {
    var totalPrice = 0.0;
    var totalListings = 0;

    for (product in products.values()) {
      for (listing in product.priceListings.values()) {
        if (listing.platform == platform) {
          totalPrice := totalPrice + listing.price;
          totalListings += 1;
        };
      };
    };

    {
      platform;
      averagePrice = if (totalListings > 0) {
        totalPrice / totalListings.toFloat();
      } else { 0.0 };
    };
  };

  public query (_) func getProductsByRating() : async [Product] {
    products.values().toArray().sort(Product.compareByRating);
  };

  public query (_) func getAllCategories() : async [Category] {
    [#electronics, #fashion, #home, #beauty, #sports, #books];
  };

  public query (_) func getAllPlatforms() : async [Platform] {
    [#flipkart, #meesho, #amazon];
  };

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
    userProfiles.add(caller, profile);
  };
};
