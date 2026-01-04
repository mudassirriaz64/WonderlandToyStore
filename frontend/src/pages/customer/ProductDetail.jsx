import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { productAPI } from "../../services/api";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { Star, ShoppingCart, Check, Truck, Shield, Heart, Share2, Copy, Facebook, Twitter, MessageCircle } from "lucide-react";
import ButtonHoverTopFlip from "../../components/common/ButtonHoverTopFlip";
import { useWishlist } from "../../context/WishlistContext";
import { reviewAPI, orderAPI } from "../../services/api";
import ReviewModal from "../../components/customer/ReviewModal";

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const [selectedImage, setSelectedImage] = useState(-1);
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [userReview, setUserReview] = useState(null);
  const [copied, setCopied] = useState(false);
  const [canReview, setCanReview] = useState(false);
  const { addToCart } = useCart();
  const { isAuthenticated, user } = useAuth();
  const { isWishlisted, add, removeByProduct } = useWishlist();

  useEffect(() => {
    fetchProduct();
    fetchReviews();
    if (isAuthenticated) {
      fetchUserReview();
      checkCanReview();
    }
  }, [id, isAuthenticated]);

  const fetchProduct = async () => {
    try {
      const response = await productAPI.getById(id);
      setProduct(response.data);
    } catch (error) {
      console.error("Error fetching product:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await reviewAPI.getByProduct(id);
      setReviews(response.data.reviews || []);
      setAverageRating(response.data.average_rating || 0);
      setTotalReviews(response.data.total_reviews || 0);
    } catch (error) {
      console.error("Error fetching reviews:", error);
    }
  };

  const fetchUserReview = async () => {
    try {
      const response = await reviewAPI.getMyReviews();
      const myReview = response.data.find((r) => r.product_id === parseInt(id));
      setUserReview(myReview || null);
    } catch (error) {
      console.error("Error fetching user review:", error);
    }
  };

  const checkCanReview = async () => {
    try {
      const response = await orderAPI.getOrders();
      const orders = response.data || [];

      // Check if user has a delivered order containing this product
      const hasDeliveredOrder = orders.some((order) => {
        if (order.status !== "delivered") return false;
        return order.items?.some(
          (item) => item.product_id === parseInt(id)
        );
      });

      setCanReview(hasDeliveredOrder);
    } catch (error) {
      console.error("Error checking review eligibility:", error);
      setCanReview(false);
    }
  };

  const handleShare = async (platform) => {
    const url = window.location.href;
    const text = `Check out ${product?.name} at Wonderland Toy Store!`;

    if (platform === "copy") {
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        alert("Failed to copy URL");
      }
    } else if (platform === "facebook") {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, "_blank");
    } else if (platform === "twitter") {
      window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`, "_blank");
    } else if (platform === "whatsapp") {
      window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, "_blank");
    }
  };

  const renderStars = (rating, size = "w-5 h-5") => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${size} ${star <= rating
              ? "text-yellow-400 fill-yellow-400"
              : "text-gray-300"
              }`}
          />
        ))}
      </div>
    );
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      alert("You must be logged in to add items to your cart. Please login to continue.");
      window.location.href = "/login";
      return;
    }

    const result = await addToCart(product.id, quantity);
    if (result.success) {
      setAddedToCart(true);
      setTimeout(() => setAddedToCart(false), 3000);
    }
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      alert("You must be logged in to add items to your wishlist. Please login to continue.");
      window.location.href = "/login";
      return;
    }
    if (isWishlisted(product.id)) {
      await removeByProduct(product.id);
    } else {
      await add(product.id);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4 text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold text-gray-800">
            Product not found
          </h2>
          <Link to="/products" className="btn-primary mt-4 inline-block">
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        {/* Breadcrumb */}
        <nav className="mb-8 text-sm text-gray-600">
          <Link to="/" className="hover:text-primary-600">
            Home
          </Link>
          <span className="mx-2">/</span>
          <Link to="/products" className="hover:text-primary-600">
            Products
          </Link>
          <span className="mx-2">/</span>
          <span className="text-gray-800">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
          {/* Product Images */}
          <div className="card p-4">
            {/* Main Image */}
            <div className="aspect-square bg-gray-50 rounded-lg overflow-hidden mb-4">
              <img
                src={
                  selectedImage === -1 || !product.additional_images || product.additional_images.length === 0
                    ? (product.image_url || "https://via.placeholder.com/500")
                    : (product.additional_images[selectedImage] || product.image_url || "https://via.placeholder.com/500")
                }
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            
            {/* Thumbnail Images */}
            {((product.image_url && product.additional_images && product.additional_images.length > 0) || 
              (product.additional_images && product.additional_images.length > 1)) && (
              <div className="grid grid-cols-4 gap-2">
                {/* Main image as first thumbnail */}
                {product.image_url && (
                  <button
                    onClick={() => setSelectedImage(-1)}
                      className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${selectedImage === -1
                        ? "border-primary-600"
                        : "border-transparent hover:border-gray-300"
                    }`}
                  >
                    <img
                      src={product.image_url}
                      alt={`${product.name} main`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                )}
                {/* Additional images */}
                {product.additional_images && product.additional_images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                      className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${selectedImage === index
                        ? "border-primary-600"
                        : "border-transparent hover:border-gray-300"
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            {product.collection_name && (
              <span className="inline-block px-3 py-1 bg-primary-600 text-white text-sm font-medium rounded-full mb-4">
                {product.collection_name}
              </span>
            )}

            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
            <h1 className="text-4xl font-display font-bold text-gray-800 mb-4">
              {product.name}
            </h1>
                <div className="flex items-center gap-3 mb-6">
              <div className="flex items-center">
                    {renderStars(Math.round(averageRating || product.rating || 0))}
                    <span className="ml-2 text-lg text-gray-600">
                      {averageRating ? averageRating.toFixed(1) : (product.rating || 5.0).toFixed(1)}
                    </span>
                    {totalReviews > 0 && (
                      <span className="ml-2 text-gray-500">
                        ({totalReviews} {totalReviews === 1 ? "review" : "reviews"})
                      </span>
                    )}
                  </div>
                </div>
              </div>
              {/* Share Buttons */}
              <div className="flex items-center gap-2 ml-4">
                <button
                  onClick={() => handleShare("copy")}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  aria-label="Copy link"
                  title="Copy link"
                >
                  {copied ? (
                    <Check className="w-5 h-5 text-green-600" />
                  ) : (
                    <Copy className="w-5 h-5 text-gray-600" />
                  )}
                </button>
                <button
                  onClick={() => handleShare("facebook")}
                  className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
                  aria-label="Share on Facebook"
                  title="Share on Facebook"
                >
                  <Facebook className="w-5 h-5 text-blue-600" />
                </button>
                <button
                  onClick={() => handleShare("twitter")}
                  className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
                  aria-label="Share on Twitter"
                  title="Share on Twitter"
                >
                  <Twitter className="w-5 h-5 text-blue-400" />
                </button>
                <button
                  onClick={() => handleShare("whatsapp")}
                  className="p-2 hover:bg-green-50 rounded-lg transition-colors"
                  aria-label="Share on WhatsApp"
                  title="Share on WhatsApp"
                >
                  <MessageCircle className="w-5 h-5 text-green-600" />
                </button>
              </div>
            </div>

            <div className="mb-6">
              <p className="text-4xl font-bold text-primary-600 mb-2">
                {product.sale ? (
                  <div>
                    <p className="text-4xl font-bold text-primary-600">
                      Rs. {product.sale_price?.toFixed(2) || product.price.toFixed(2)}
                    </p>
                    <p className="text-xl text-gray-500 line-through mt-1">
                      Rs. {product.original_price?.toFixed(2) || product.price.toFixed(2)}
                    </p>
                    <span className="inline-block mt-2 px-3 py-1 bg-red-500 text-white text-sm font-medium rounded">
                      {product.sale?.name || "Sale!"}
                    </span>
                  </div>
                ) : (
                  <p className="text-4xl font-bold text-primary-600">
                Rs. {product.price.toFixed(2)}
                  </p>
                )}
              </p>
              {product.stock_quantity > 0 ? (
                <p className="text-green-600 flex items-center">
                  <Check className="w-5 h-5 mr-1" />
                  In Stock ({product.stock_quantity} available)
                </p>
              ) : (
                <p className="text-red-600">Out of Stock</p>
              )}
            </div>

            <div className="mb-6">
              <h3 className="font-display font-semibold text-lg text-gray-800 mb-2">
                Description
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {product.description ||
                  "This amazing toy will bring hours of fun and learning to children. Made with high-quality materials and designed for safety and durability."}
              </p>
            </div>

            {product.age_range && (
              <div className="mb-6">
                <h3 className="font-display font-semibold text-lg text-gray-800 mb-2">
                  Age Range
                </h3>
                <p className="text-gray-600">{product.age_range}</p>
              </div>
            )}

            {product.brand && (
              <div className="mb-6">
                <h3 className="font-display font-semibold text-lg text-gray-800 mb-2">
                  Brand
                </h3>
                <p className="text-gray-600">{product.brand}</p>
              </div>
            )}

            {/* Quantity Selector */}
            <div className="mb-6">
              <label className="block font-display font-semibold text-lg text-gray-800 mb-2">
                Quantity
              </label>
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center"
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span className="text-xl font-medium w-12 text-center">
                  {quantity}
                </span>
                <button
                  onClick={() =>
                    setQuantity(
                      Math.min(
                        product.stock_quantity || 1,
                        quantity + 1
                      )
                    )
                  }
                  className="w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center"
                  aria-label="Increase quantity"
                  disabled={quantity >= (product.stock_quantity || 1)}
                >
                  +
                </button>
              </div>
            </div>

            {/* Add to Cart / Wishlist Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 mb-4">
              <ButtonHoverTopFlip
                onClick={handleAddToCart}
                disabled={product.stock_quantity === 0 || addedToCart}
                className="flex-1"
              >
                {addedToCart ? (
                  <>
                    <Check className="w-5 h-5 mr-2" />
                    Added to Cart!
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-5 h-5 mr-2" />
                    Add to Cart
                  </>
                )}
              </ButtonHoverTopFlip>
              <button
                onClick={handleToggleWishlist}
                className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border transition w-full sm:w-48 ${isWishlisted(product.id)
                    ? "border-primary-600 text-primary-700 bg-primary-50"
                    : "border-gray-200 text-gray-700 hover:border-primary-300"
                }`}
              >
                <Heart
                  className={`w-5 h-5 ${isWishlisted(product.id)
                      ? "text-primary-600 fill-primary-600"
                      : "text-gray-500"
                  }`}
                />
                {isWishlisted(product.id) ? "Saved" : "Save"}
              </button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-2 gap-4 mt-8">
              <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                <Truck className="w-6 h-6 text-primary-600" />
                <div>
                  <p className="font-medium text-gray-800">Free Shipping</p>
                  <p className="text-sm text-gray-600">On orders over $50</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                <Shield className="w-6 h-6 text-primary-600" />
                <div>
                  <p className="font-medium text-gray-800">
                    Quality Guaranteed
                  </p>
                  <p className="text-sm text-gray-600">Safe & certified</p>
                </div>
              </div>
            </div>

            {/* Reviews Section */}
            <div className="mt-10 pt-10 border-t border-gray-200">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-display font-semibold text-gray-800">
                  Customer Reviews
                  {totalReviews > 0 && (
                    <span className="ml-2 text-lg font-normal text-gray-500">
                      ({totalReviews})
                    </span>
                  )}
                </h3>
                {isAuthenticated && (canReview || userReview) && (
                  <button
                    onClick={() => setShowReviewModal(true)}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium"
                  >
                    {userReview ? "Edit Your Review" : "Write a Review"}
                  </button>
                )}
              </div>

              {isAuthenticated && !canReview && !userReview && (
                <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-blue-700 text-sm">
                    You can only review products you've purchased after delivery.{" "}
                    <Link to="/orders" className="font-medium hover:underline">
                      View your orders
                    </Link>
                  </p>
                </div>
              )}

              {!isAuthenticated && (
                <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <p className="text-gray-600 text-sm">
                    <Link to="/login" className="text-primary-600 hover:underline font-medium">
                      Sign in
                    </Link>{" "}
                    to write a review
                  </p>
                </div>
              )}

              {/* User's Review */}
              {userReview && (
                <div className="mb-6 p-6 bg-primary-50 border border-primary-200 rounded-xl">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold text-gray-800">Your Review</p>
                      <div className="mt-1">{renderStars(userReview.rating)}</div>
                    </div>
                    <button
                      onClick={() => setShowReviewModal(true)}
                      className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                    >
                      Edit
                    </button>
                  </div>
                  {userReview.comment && (
                    <p className="text-gray-700 mt-3 whitespace-pre-wrap">
                      {userReview.comment}
                    </p>
                  )}
                  <p className="text-xs text-gray-500 mt-3">
                    Reviewed on {new Date(userReview.created_at).toLocaleDateString()}
                  </p>
                </div>
              )}

              {/* Reviews List */}
              {reviews.length > 0 ? (
                <div className="space-y-6">
                  {reviews
                    .filter((review) => !userReview || review.id !== userReview.id)
                    .map((review) => (
                      <div
                        key={review.id}
                        className="p-6 bg-white border border-gray-200 rounded-xl"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <p className="font-semibold text-gray-800">
                              {review.user?.first_name && review.user?.last_name
                                ? `${review.user.first_name} ${review.user.last_name}`
                                : review.user?.username || "Anonymous"}
                            </p>
                            <div className="mt-1 flex items-center gap-3">
                              {renderStars(review.rating)}
                              <span className="text-sm text-gray-500">
                                {new Date(review.created_at).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>
                        {review.comment && (
                          <p className="text-gray-700 mt-3 whitespace-pre-wrap">
                            {review.comment}
                          </p>
                        )}
                      </div>
                    ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-white border border-gray-200 rounded-xl">
                  <p className="text-gray-600">
                    No reviews yet. Be the first to review this product!
                  </p>
                </div>
              )}
            </div>

            {/* Related products placeholder */}
            <div className="mt-10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-display font-semibold text-gray-800">
                  You might also like
                </h3>
                <Link to="/products" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                  View all
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {Array.from({ length: 2 }).map((_, idx) => (
                  <div key={idx} className="p-3 border border-gray-200 rounded-lg bg-white">
                    <div className="h-28 bg-gray-100 rounded mb-3" />
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                    <div className="h-4 bg-gray-200 rounded w-1/2" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Review Modal */}
      {showReviewModal && product && (
        <ReviewModal
          product={product}
          existingReview={userReview}
          onClose={() => setShowReviewModal(false)}
          onSuccess={() => {
            fetchReviews();
            fetchUserReview();
            setShowReviewModal(false);
          }}
        />
      )}
    </div>
  );
};

export default ProductDetail;
