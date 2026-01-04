import { useState, useEffect, useRef } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { productAPI } from "../../services/api";
import { Search as SearchIcon, Filter, Star, Heart, X } from "lucide-react";
import {
  ParticleCard,
  GlobalSpotlight,
} from "../../components/common/MagicBento";
import ButtonHoverTopFlip from "../../components/common/ButtonHoverTopFlip";
import { useWishlist } from "../../context/WishlistContext";
import { useAuth } from "../../context/AuthContext";

const Search = () => {
  const [products, setProducts] = useState([]);
  const [rawProducts, setRawProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("q") || searchParams.get("search") || ""
  );
  const [selectedCollection, setSelectedCollection] = useState(
    searchParams.get("collection_id") || ""
  );
  const [sortOption, setSortOption] = useState("featured");
  const [collections, setCollections] = useState([]);
  const [priceRange, setPriceRange] = useState({ min: 0, max: 10000 }); // Default to high value to avoid filtering out products initially
  const [maxPrice, setMaxPrice] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const gridRef = useRef(null);
  const { add, removeByProduct, isWishlisted } = useWishlist();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const hasActiveFilters =
    !!selectedCollection ||
    inStockOnly ||
    priceRange.min > 0 ||
    (maxPrice && priceRange.max && priceRange.max < maxPrice);

  const sortProducts = (list) => {
    const items = [...list];
    switch (sortOption) {
      case "price-asc":
        return items.sort((a, b) => a.price - b.price);
      case "price-desc":
        return items.sort((a, b) => b.price - a.price);
      case "name-asc":
        return items.sort((a, b) => a.name.localeCompare(b.name));
      case "newest":
        return items.sort((a, b) => b.id - a.id);
      default:
        return items;
    }
  };

  // Fetch collections on mount
  useEffect(() => {
    fetchCollections();
  }, []);

  // Update searchTerm from URL params on mount and when URL changes externally
  useEffect(() => {
    const urlSearchTerm = searchParams.get("q") || searchParams.get("search") || "";
    if (urlSearchTerm !== searchTerm) {
      setSearchTerm(urlSearchTerm);
    }
  }, [searchParams]);

  // Debounced search - triggers when searchTerm changes (user typing)
  useEffect(() => {
    const currentSearch = searchTerm.trim();
    const urlSearchTerm = searchParams.get("q") || searchParams.get("search") || "";
    
    // Only update URL if search term is different from URL
    if (currentSearch !== urlSearchTerm) {
      if (!currentSearch) {
        // Clear search if empty
        const params = new URLSearchParams(searchParams);
        params.delete("q");
        params.delete("search");
        setSearchParams(params);
        setProducts([]);
        setRawProducts([]);
        setLoading(false);
        return;
      }

      // Debounce the search to avoid too many API calls
      const searchTimer = setTimeout(() => {
        const params = new URLSearchParams(searchParams);
        params.set("q", currentSearch);
        params.set("search", currentSearch);
        setSearchParams(params);
      }, 300); // 300ms delay

      return () => clearTimeout(searchTimer);
    }
  }, [searchTerm]);

  // Fetch products when search params change (after debounce)
  useEffect(() => {
    const urlSearchTerm = searchParams.get("q") || searchParams.get("search") || "";
    const urlCollection = searchParams.get("collection_id") || "";
    
    // Update selectedCollection from URL if different
    if (urlCollection !== selectedCollection) {
      setSelectedCollection(urlCollection);
    }
    
    if (urlSearchTerm) {
      fetchProducts();
    } else if (searchParams.toString() === "") {
      // Only clear if there are no params at all
      setProducts([]);
      setRawProducts([]);
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    if (rawProducts.length > 0) {
      applyFilters(rawProducts);
    }
  }, [sortOption, priceRange, inStockOnly, rawProducts, maxPrice]);

  const fetchCollections = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/collections");
      const data = await response.json();
      setCollections(data);
    } catch (error) {
      console.error("Error fetching collections:", error);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const apiParams = {};

      // Get search term and collection from URL params (which is the source of truth)
      const urlSearchTerm = searchParams.get("q") || searchParams.get("search") || "";
      const urlCollection = searchParams.get("collection_id") || "";
      if (urlSearchTerm) apiParams.search = urlSearchTerm;
      if (urlCollection) apiParams.collection_id = urlCollection;

      const response = await productAPI.getAll(apiParams);
      const fetched = response.data;
      const derivedMaxPrice = fetched.length
        ? Math.ceil(Math.max(...fetched.map((p) => p.price)))
        : 0;

      const newMaxPrice = derivedMaxPrice || 10000;
      setMaxPrice(derivedMaxPrice);
      // Update priceRange and rawProducts together
      // The useEffect will call applyFilters which now uses maxPrice as fallback
      setPriceRange({
        min: 0,
        max: newMaxPrice,
      });
      setRawProducts(fetched);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = (list = rawProducts) => {
    const filtered = (list || [])
      .filter((product) => {
        // Use maxPrice if priceRange.max is 0 or not set
        const effectiveMax = (priceRange.max && priceRange.max > 0) 
          ? priceRange.max 
          : (maxPrice || 10000);
        const withinPrice =
          product.price >= (priceRange.min || 0) &&
          product.price <= effectiveMax;
        const inStockPass = !inStockOnly || product.stock_quantity > 0;
        return withinPrice && inStockPass;
      });

    setProducts(sortProducts(filtered));
  };

  const toggleWishlist = async (productId, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      alert("You must be logged in to add items to your wishlist. Please login to continue.");
      navigate("/login");
      return;
    }
    if (isWishlisted(productId)) {
      await removeByProduct(productId);
    } else {
      await add(productId);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    // Search is now handled automatically via useEffect, but Enter key can trigger immediate search
    const currentSearch = searchTerm.trim();
    if (!currentSearch) {
      return;
    }
    // Immediately update URL params (bypass debounce)
    const params = new URLSearchParams(searchParams);
    params.set("q", currentSearch);
    params.set("search", currentSearch);
    setSearchParams(params);
  };

  const updateFilters = (newFilters) => {
    const params = new URLSearchParams(searchParams);

    Object.entries(newFilters).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    });

    setSearchParams(params);
  };

  const clearSearch = () => {
    setSearchTerm("");
    setSearchParams({});
    setProducts([]);
    setRawProducts([]);
  };

  const clearFilters = () => {
    setSelectedCollection("");
    setInStockOnly(false);
    setPriceRange({ min: 0, max: maxPrice });
    setSortOption("featured");
    const params = new URLSearchParams(searchParams);
    if (searchTerm) {
      params.set("q", searchTerm);
      params.set("search", searchTerm);
    }
    params.delete("collection_id");
    setSearchParams(params);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      {/* Global Spotlight Effect */}
      <GlobalSpotlight
        gridRef={gridRef}
        enabled={true}
        spotlightRadius={300}
        glowColor="255, 107, 157"
      />

      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-4xl font-display font-bold text-gray-800 mb-4">
            Search Products
          </h1>
          <p className="text-xl text-gray-600">
            Find the perfect toy for your needs
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="flex-1 relative">
              <SearchIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search for toys, brands, or descriptions..."
                className="input-field pl-12 pr-12 text-lg py-4"
                autoFocus
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  aria-label="Clear search"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
            <ButtonHoverTopFlip type="submit" className="px-8">
              Search
            </ButtonHoverTopFlip>
          </form>
        </div>

        {/* Collection Pills */}
        {collections.length > 0 && (
          <div className="mb-6 flex flex-wrap gap-2">
            <button
              onClick={() => {
                setSelectedCollection("");
                updateFilters({ collection_id: "" });
              }}
              className={`px-3 py-1 rounded-full text-sm border transition ${
                selectedCollection === ""
                  ? "bg-primary-600 text-white border-primary-600"
                  : "bg-white text-gray-700 border-gray-200 hover:border-primary-300"
              }`}
            >
              All Collections
            </button>
            {collections.map((collection) => (
              <button
                key={collection.id}
                onClick={() => {
                  setSelectedCollection(collection.id.toString());
                  updateFilters({ collection_id: collection.id.toString() });
                }}
                className={`px-3 py-1 rounded-full text-sm border transition ${
                  selectedCollection === collection.id.toString()
                    ? "bg-primary-600 text-white border-primary-600"
                    : "bg-white text-gray-700 border-gray-200 hover:border-primary-300"
                }`}
              >
                {collection.name}
              </button>
            ))}
          </div>
        )}

        {/* Sort and Filters */}
        <div className="mb-8 flex flex-col lg:flex-row gap-4 lg:items-center">
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600">Sort by</label>
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="input-field !py-2 !px-3"
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A to Z</option>
            </select>
          </div>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              Clear Filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-display font-semibold text-gray-800 flex items-center">
                  <Filter className="w-5 h-5 mr-2" />
                  Filters
                </h2>
                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="text-sm text-primary-600 hover:text-primary-700"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* Collection Filter */}
              {collections.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-medium text-gray-800 mb-3">Collection</h3>
                  <div className="space-y-2">
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="collection"
                        checked={selectedCollection === ""}
                        onChange={() => {
                          setSelectedCollection("");
                          updateFilters({ collection_id: "" });
                        }}
                        className="w-4 h-4 text-primary-600 focus:ring-primary-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">All collections</span>
                    </label>
                    {collections.map((collection) => (
                      <label
                        key={collection.id}
                        className="flex items-center cursor-pointer"
                      >
                        <input
                          type="radio"
                          name="collection"
                          checked={selectedCollection === collection.id.toString()}
                          onChange={() => {
                            setSelectedCollection(collection.id.toString());
                            updateFilters({
                              collection_id: collection.id.toString(),
                            });
                          }}
                          className="w-4 h-4 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">
                          {collection.name}
                          <span className="ml-1 text-xs text-gray-500">
                            ({collection.product_count})
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Price Range */}
              {maxPrice > 0 && (
                <div className="mb-6">
                  <h3 className="font-medium text-gray-800 mb-3">Price Range</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm text-gray-600">
                        Min: Rs. {priceRange.min}
                      </label>
                      <input
                        type="range"
                        min="0"
                        max={maxPrice || 0}
                        value={priceRange.min}
                        onChange={(e) => {
                          const value = Number(e.target.value);
                          setPriceRange((prev) => ({
                            ...prev,
                            min: Math.min(value, prev.max),
                          }));
                        }}
                        className="w-full accent-primary-600"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-gray-600">
                        Max: Rs. {priceRange.max || maxPrice}
                      </label>
                      <input
                        type="range"
                        min={priceRange.min}
                        max={maxPrice || 0}
                        value={priceRange.max || maxPrice}
                        onChange={(e) => {
                          const value = Number(e.target.value);
                          setPriceRange((prev) => ({
                            ...prev,
                            max: Math.max(value, prev.min),
                          }));
                        }}
                        className="w-full accent-primary-600"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Stock Toggle */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-800">In Stock Only</h3>
                  <p className="text-sm text-gray-600">Hide items that are sold out</p>
                </div>
                <label className="inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:bg-primary-600 transition" />
                </label>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <div className="lg:col-span-3 bento-section" ref={gridRef}>
            {!searchTerm ? (
              <div className="text-center py-12 card">
                <SearchIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  Start Searching
                </h3>
                <p className="text-gray-600 mb-6">
                  Enter a search term above to find products
                </p>
              </div>
            ) : loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div key={idx} className="card overflow-hidden animate-pulse">
                    <div className="aspect-square bg-gray-200" />
                    <div className="p-4 space-y-3">
                      <div className="h-4 bg-gray-200 rounded w-24" />
                      <div className="h-5 bg-gray-200 rounded w-3/4" />
                      <div className="flex items-center gap-2">
                        <div className="h-4 w-4 bg-gray-200 rounded" />
                        <div className="h-4 bg-gray-200 rounded w-12" />
                      </div>
                      <div className="h-6 bg-gray-200 rounded w-32" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length > 0 ? (
              <>
                <div className="mb-4 text-gray-600">
                  Found {products.length} product{products.length !== 1 ? "s" : ""} for "{searchTerm}"
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((product) => (
                    <ParticleCard
                      key={product.id}
                      particleCount={8}
                      glowColor="255, 107, 157"
                      enableTilt={true}
                      clickEffect={true}
                      enableMagnetism={true}
                    >
                      <Link
                        to={`/products/${product.id}`}
                        className="card overflow-hidden group block h-full"
                      >
                        <div className="relative aspect-square bg-gray-100 overflow-hidden">
                          <button
                            onClick={(e) => toggleWishlist(product.id, e)}
                            className="absolute top-3 right-3 z-10 p-2 bg-white/80 rounded-full shadow hover:bg-white"
                            aria-label="Toggle wishlist"
                          >
                            <Heart
                              className={`w-5 h-5 ${
                                isWishlisted(product.id)
                                  ? "text-primary-600 fill-primary-600"
                                  : "text-gray-500"
                              }`}
                            />
                          </button>
                          <img
                            src={
                              product.image_url ||
                              "https://via.placeholder.com/300"
                            }
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                        <div className="p-4">
                          {product.collection_name && (
                            <span className="inline-block px-2 py-1 bg-primary-600 text-white text-xs font-medium rounded mb-2">
                              {product.collection_name}
                            </span>
                          )}
                          <h3 className="font-display font-semibold text-lg text-gray-800 mb-2 line-clamp-2">
                            {product.name}
                          </h3>
                          <div className="flex items-center mb-2">
                            <Star className="w-4 h-4 text-yellow-400 fill-current" />
                            <span className="ml-1 text-sm text-gray-600">
                              {product.rating || 5.0}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <div>
                              {product.sale ? (
                                <div>
                                  <p className="text-xl font-bold text-primary-600">
                                    Rs. {product.sale_price?.toFixed(2) || product.price.toFixed(2)}
                                  </p>
                                  <p className="text-sm text-gray-500 line-through">
                                    Rs. {product.original_price?.toFixed(2) || product.price.toFixed(2)}
                                  </p>
                                  <span className="inline-block mt-1 px-2 py-0.5 bg-red-500 text-white text-xs font-medium rounded">
                                    Sale!
                                  </span>
                                </div>
                              ) : (
                                <p className="text-2xl font-bold text-primary-600">
                                  Rs. {product.price.toFixed(2)}
                                </p>
                              )}
                            </div>
                            {product.stock_quantity > 0 ? (
                              <span className="text-sm text-green-600">
                                In Stock
                              </span>
                            ) : (
                              <span className="text-sm text-red-600">
                                Out of Stock
                              </span>
                            )}
                          </div>
                        </div>
                      </Link>
                    </ParticleCard>
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-12 card">
                <SearchIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  No products found
                </h3>
                <p className="text-gray-600 mb-6">
                  Try adjusting your search terms or filters
                </p>
                <div className="space-x-2">
                  <ButtonHoverTopFlip onClick={clearFilters}>
                    Clear Filters
                  </ButtonHoverTopFlip>
                  <button
                    onClick={clearSearch}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  >
                    Clear Search
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Search;

