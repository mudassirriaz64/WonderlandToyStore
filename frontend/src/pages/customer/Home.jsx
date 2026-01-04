import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { productAPI, reviewAPI } from "../../services/api";
import HeroScene from "../../components/three/HeroScene";
import { ArrowRight, Star, Truck, Shield, HeadphonesIcon, Sparkles, Heart, Award, TrendingUp, Gift, ShoppingCart, Clock, Users } from "lucide-react";
import { useWishlist } from "../../context/WishlistContext";
import { useAuth } from "../../context/AuthContext";

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [productsWithReviews, setProductsWithReviews] = useState([]);
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const { add, removeByProduct, isWishlisted } = useWishlist();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchFeaturedProducts();
    fetchCollections();
  }, []);

  const fetchFeaturedProducts = async () => {
    try {
      const response = await productAPI.getFeatured();
      const products = response.data || [];
      setFeaturedProducts(products);
      
      // Fetch reviews for each product (don't filter - show all products)
      const productsWithReviewsData = await Promise.all(
        products.map(async (product) => {
          try {
            const reviewsResponse = await reviewAPI.getByProduct(product.id);
            const reviews = reviewsResponse.data || [];
            
            // Include product even if no reviews, but add review data if available
            if (reviews.length > 0) {
              // Calculate average rating
              const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
              return {
                ...product,
                reviews: reviews,
                averageRating: avgRating,
                reviewCount: reviews.length,
                hasReviews: true
              };
            }
            // Return product without reviews
            return {
              ...product,
              reviews: [],
              averageRating: 0,
              reviewCount: 0,
              hasReviews: false
            };
          } catch (error) {
            console.error(`Error fetching reviews for product ${product.id}:`, error);
            // Return product even if review fetch fails
            return {
              ...product,
              reviews: [],
              averageRating: 0,
              reviewCount: 0,
              hasReviews: false
            };
          }
        })
      );
      
      // Show all products, but prioritize those with reviews
      const sortedProducts = productsWithReviewsData.sort((a, b) => {
        if (a.hasReviews && !b.hasReviews) return -1;
        if (!a.hasReviews && b.hasReviews) return 1;
        return 0;
      });
      
      setProductsWithReviews(sortedProducts);
    } catch (error) {
      console.error("Error fetching featured products:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCollections = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await fetch(`${API_URL}/api/collections`);
      const data = await response.json();
      setCollections(data);
    } catch (error) {
      console.error("Error fetching collections:", error);
    }
  };

  const collectionIcons = [
    "🦸", "👧", "🧱", "📚", "🚗", "🧩", "🎮", "🎨", "⚽", "🎪"
  ];

  const collectionColors = [
    "bg-red-100 text-red-600",
    "bg-pink-100 text-pink-600",
    "bg-blue-100 text-blue-600",
    "bg-green-100 text-green-600",
    "bg-yellow-100 text-yellow-600",
    "bg-purple-100 text-purple-600",
    "bg-indigo-100 text-indigo-600",
    "bg-orange-100 text-orange-600",
    "bg-teal-100 text-teal-600",
    "bg-cyan-100 text-cyan-600"
  ];

  const features = [
    {
      icon: <Truck className="w-8 h-8" />,
      title: "Free Shipping",
      description: "On orders over Rs. 5000",
      color: "from-blue-500 to-blue-600",
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: "Safe & Secure",
      description: "Quality guaranteed",
      color: "from-green-500 to-green-600",
    },
    {
      icon: <HeadphonesIcon className="w-8 h-8" />,
      title: "24/7 Support",
      description: "Always here to help",
      color: "from-purple-500 to-purple-600",
    },
    {
      icon: <Heart className="w-8 h-8" />,
      title: "Easy Returns",
      description: "30-day return policy",
      color: "from-pink-500 to-pink-600",
    },
  ];

  const handleToggleWishlist = async (productId, e) => {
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

  return (
    <div className="min-h-screen">
      {/* Hero Section with 3D Scene */}
      <section className="relative bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 left-10 w-72 h-72 bg-pink-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
          <div className="absolute top-40 right-10 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
        </div>
        
        <div className="container mx-auto px-4 py-12 md:py-20 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            {/* Text Content */}
            <div className="text-center lg:text-left z-10 animate-fade-in">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full text-sm font-medium text-purple-600 mb-6 shadow-sm">
                <Sparkles className="w-4 h-4" />
                <span>Premium Quality Toys</span>
              </div>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-display font-bold mb-6 leading-tight">
                <span className="bg-gradient-to-r from-pink-600 via-purple-600 to-blue-600 bg-clip-text text-transparent">
                  Magical Toys
                </span>
                <br />
                <span className="text-gray-800">For Every Child</span>
              </h1>
              <p className="text-xl text-gray-600 mb-8 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Discover a world of imagination with our curated collection of
                quality toys that inspire creativity, learning, and endless fun.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link
                  to="/products"
                  className="btn-primary inline-flex items-center justify-center group hover:scale-105 transition-transform"
                >
                  Shop Now
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  to="/categories"
                  className="btn-secondary inline-flex items-center justify-center hover:scale-105 transition-transform"
                >
                  Browse Categories
                </Link>
              </div>
              
              {/* Stats */}
              <div className="mt-12 grid grid-cols-3 gap-6 pt-8 border-t border-gray-200">
                <div>
                  <div className="text-3xl font-bold text-gray-800">10K+</div>
                  <div className="text-sm text-gray-600">Happy Customers</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-gray-800">500+</div>
                  <div className="text-sm text-gray-600">Products</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-gray-800">4.9★</div>
                  <div className="text-sm text-gray-600">Average Rating</div>
                </div>
              </div>
            </div>

            {/* 3D Scene */}
            <div className="order-first lg:order-last animate-fade-in-up">
              <HeroScene />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white border-y border-gray-200">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="group relative p-6 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200 hover:border-transparent hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className={`flex-shrink-0 w-16 h-16 bg-gradient-to-br ${feature.color} rounded-2xl flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                  {feature.icon}
                </div>
                <div>
                  <h3 className="font-display font-semibold text-lg text-gray-800 mb-1">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 text-sm">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Collections Section */}
      <section className="py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-purple-600" />
              <span className="text-sm font-semibold text-purple-600 uppercase tracking-wide">Collections</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-800 mb-4">
              Shop by Collection
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Find the perfect toy for every age and interest. From action figures to educational games, we have something special for everyone.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
            {collections.length > 0 ? collections.map((collection, index) => (
              <Link
                key={collection.id}
                to={`/products?collection=${collection.id}`}
                className="group relative p-6 bg-white rounded-2xl border-2 border-gray-200 hover:border-purple-500 hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 text-center"
              >
                <div
                  className={`w-20 h-20 ${collectionColors[index % collectionColors.length]} rounded-2xl flex items-center justify-center text-5xl mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 shadow-md`}
                >
                  {collectionIcons[index % collectionIcons.length]}
                </div>
                <h3 className="font-display font-semibold text-gray-800 mb-1 group-hover:text-purple-600 transition-colors">
                  {collection.name}
                </h3>
                <p className="text-xs text-gray-500 font-medium">
                  {collection.product_count} {collection.product_count === 1 ? 'item' : 'items'}
                </p>
                <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowRight className="w-4 h-4 text-purple-600" />
                </div>
              </Link>
            )) : (
              <div className="col-span-full text-center py-12">
                <p className="text-gray-500">Collections coming soon!</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-20 bg-white relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-100 rounded-full mix-blend-multiply filter blur-3xl opacity-10"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-pink-100 rounded-full mix-blend-multiply filter blur-3xl opacity-10"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 mb-4">
              <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
              <span className="text-sm font-semibold text-yellow-600 uppercase tracking-wide">Best Sellers</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-800 mb-4">
              Featured Products
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Our most popular toys loved by kids everywhere. Hand-picked quality items that bring joy and learning.
            </p>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : productsWithReviews.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {productsWithReviews.slice(0, 8).map((product) => (
                <Link
                  key={product.id}
                  to={`/products/${product.id}`}
                  className="group relative bg-white rounded-2xl overflow-hidden border border-gray-200 hover:border-purple-500 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="aspect-square bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden relative">
                    <img
                      src={
                        product.image_url || "https://via.placeholder.com/300"
                      }
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    {product.sale_price && (
                      <div className="absolute top-3 left-3 px-3 py-1 bg-red-500 text-white text-xs font-bold rounded-full shadow-lg">
                        SALE!
                      </div>
                    )}
                    <button
                      onClick={(e) => handleToggleWishlist(product.id, e)}
                      className="absolute top-3 right-3 z-10 p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-white transition-all hover:scale-110"
                      aria-label="Toggle wishlist"
                    >
                      <Heart
                        className={`w-5 h-5 transition-colors ${
                          isWishlisted(product.id)
                            ? "text-red-500 fill-red-500"
                            : "text-gray-600 hover:text-red-500"
                        }`}
                      />
                    </button>
                  </div>
                  <div className="p-5">
                    <h3 className="font-display font-semibold text-lg text-gray-800 mb-2 line-clamp-2 group-hover:text-purple-600 transition-colors">
                      {product.name}
                    </h3>
                    {product.hasReviews ? (
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-1">
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <Star 
                                key={i} 
                                className={`w-4 h-4 ${i < Math.floor(product.averageRating || 0) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
                              />
                            ))}
                          </div>
                          <span className="ml-2 text-sm text-gray-600 font-medium">
                            ({product.averageRating?.toFixed(1) || '0.0'})
                          </span>
                        </div>
                        <span className="text-xs text-gray-500">
                          {product.reviewCount} {product.reviewCount === 1 ? 'review' : 'reviews'}
                        </span>
                      </div>
                    ) : (
                      <div className="mb-3">
                        <div className="flex items-center gap-1">
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <Star 
                                key={i} 
                                className="w-4 h-4 text-gray-300" 
                              />
                            ))}
                          </div>
                          <span className="ml-2 text-sm text-gray-400 font-medium">
                            No reviews yet
                          </span>
                        </div>
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <div>
                        {product.sale_price ? (
                          <div>
                            <p className="text-2xl font-bold text-purple-600">
                              Rs. {product.sale_price.toFixed(2)}
                            </p>
                            <p className="text-sm text-gray-500 line-through">
                              Rs. {product.original_price?.toFixed(2) || product.price?.toFixed(2)}
                            </p>
                          </div>
                        ) : (
                          <p className="text-2xl font-bold text-purple-600">
                            Rs. {product.price?.toFixed(2) || '0.00'}
                          </p>
                        )}
                      </div>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-white hover:bg-purple-700 transition-colors">
                          <ArrowRight className="w-5 h-5" />
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-600">No featured products available yet. Check back soon!</p>
            </div>
          )}

          <div className="text-center mt-12">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl hover:shadow-xl hover:scale-105 transition-all duration-300"
            >
              View All Products
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Special Offers Banner */}
      <section className="py-12 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                <Gift className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-1">Special Offers</h3>
                <p className="text-white/90">Get amazing discounts on selected items</p>
              </div>
            </div>
            <Link
              to="/products?sale=true"
              className="px-8 py-3 bg-white text-purple-600 font-semibold rounded-xl hover:bg-gray-100 transition-colors shadow-lg hover:shadow-xl whitespace-nowrap"
            >
              Shop Sale Items
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 mb-4">
              <Award className="w-5 h-5 text-yellow-500" />
              <span className="text-sm font-semibold text-yellow-600 uppercase tracking-wide">Testimonials</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-800 mb-4">
              What Our Customers Say
            </h2>
            <p className="text-xl text-gray-600">
              Real feedback from happy families
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: "Sarah Ahmed",
                rating: 5,
                text: "Amazing quality toys! My kids absolutely love them. Fast shipping and great customer service.",
                location: "Karachi"
              },
              {
                name: "Ali Khan",
                rating: 5,
                text: "Best toy store in Pakistan. Great variety and excellent prices. Highly recommended!",
                location: "Lahore"
              },
              {
                name: "Fatima Ali",
                rating: 5,
                text: "The educational toys are fantastic! My daughter has learned so much while having fun.",
                location: "Islamabad"
              }
            ].map((testimonial, index) => (
              <div key={index} className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow border border-gray-200">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-700 mb-4 italic">"{testimonial.text}"</p>
                <div>
                  <p className="font-semibold text-gray-800">{testimonial.name}</p>
                  <p className="text-sm text-gray-500">{testimonial.location}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 mb-4">
              <Award className="w-5 h-5 text-purple-600" />
              <span className="text-sm font-semibold text-purple-600 uppercase tracking-wide">Why Choose Us</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-800 mb-4">
              The Best Toy Shopping Experience
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We're committed to bringing you the finest toys with exceptional service
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: <Star className="w-8 h-8" />,
                title: "Curated Selection",
                description: "Every product is carefully selected for quality, safety, and fun value. We only offer toys that meet our high standards.",
                color: "from-yellow-400 to-orange-500"
              },
              {
                icon: <ShoppingCart className="w-8 h-8" />,
                title: "Easy Shopping",
                description: "Simple checkout process, multiple payment options, and fast delivery. Shopping for toys has never been easier!",
                color: "from-blue-400 to-purple-500"
              },
              {
                icon: <Users className="w-8 h-8" />,
                title: "Community Trusted",
                description: "Join thousands of satisfied parents who trust us for their children's toys. Read real reviews from real customers.",
                color: "from-pink-400 to-red-500"
              },
              {
                icon: <Clock className="w-8 h-8" />,
                title: "Fast Delivery",
                description: "Quick processing and reliable shipping. Get your toys delivered to your doorstep in no time.",
                color: "from-green-400 to-teal-500"
              },
              {
                icon: <Shield className="w-8 h-8" />,
                title: "Safe & Certified",
                description: "All products meet safety standards and certifications. Your child's safety is our top priority.",
                color: "from-indigo-400 to-blue-500"
              },
              {
                icon: <Heart className="w-8 h-8" />,
                title: "Customer First",
                description: "24/7 customer support, easy returns, and a satisfaction guarantee. Your happiness matters to us.",
                color: "from-rose-400 to-pink-500"
              }
            ].map((item, index) => (
              <div key={index} className="group p-6 bg-gradient-to-br from-gray-50 to-white rounded-2xl border border-gray-200 hover:border-purple-300 hover:shadow-xl transition-all duration-300">
                <div className={`w-16 h-16 bg-gradient-to-br ${item.color} rounded-2xl flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                  {item.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">{item.title}</h3>
                <p className="text-gray-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16 bg-gradient-to-r from-purple-50 via-pink-50 to-blue-50 border-y border-gray-200">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-purple-600" />
              <span className="text-sm font-semibold text-purple-600 uppercase tracking-wide">Stay Updated</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-display font-bold text-gray-800 mb-4">
              Get Exclusive Deals & Updates
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Subscribe to our newsletter and be the first to know about new arrivals, special offers, and exciting promotions!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
              />
              <button className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-300 hover:scale-105">
                Subscribe
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-purple-600 via-pink-600 to-blue-600 text-white relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white/10 rounded-full mix-blend-overlay filter blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/10 rounded-full mix-blend-overlay filter blur-3xl"></div>
        </div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">
            Ready to Start Shopping?
          </h2>
          <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
            Join thousands of happy customers and find the perfect toy today! Create your account and enjoy exclusive deals.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="px-8 py-4 bg-white text-purple-600 hover:bg-gray-100 font-semibold rounded-xl transition-all duration-200 shadow-xl hover:shadow-2xl hover:scale-105 inline-block"
            >
              Create Account
            </Link>
            <Link
              to="/products"
              className="px-8 py-4 bg-white/20 backdrop-blur-sm text-white hover:bg-white/30 font-semibold rounded-xl transition-all duration-200 border-2 border-white/30 hover:border-white/50 inline-block"
            >
              Browse Products
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
