import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { reviewAPI } from "../../services/api";
import { Star, Edit2, Trash2, Package } from "lucide-react";

const MyReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const response = await reviewAPI.getMyReviews();
      setReviews(response.data || []);
      setError("");
    } catch (err) {
      console.error("Error fetching reviews:", err);
      setError(err.response?.data?.error || "Failed to load reviews");
      if (err.response?.status === 401) {
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (reviewId) => {
    if (!window.confirm("Are you sure you want to delete this review?")) {
      return;
    }

    try {
      await reviewAPI.delete(reviewId);
      setReviews(reviews.filter((r) => r.id !== reviewId));
    } catch (err) {
      alert(err.response?.data?.error || "Failed to delete review");
    }
  };

  const renderStars = (rating) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-5 h-5 ${
              star <= rating
                ? "text-yellow-400 fill-yellow-400"
                : "text-gray-300"
            }`}
          />
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 px-4">
        <div className="max-w-6xl mx-auto py-12 flex justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20 px-4">
      <div className="max-w-6xl mx-auto py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold text-gray-800 mb-2">
            My Reviews
          </h1>
          <p className="text-gray-600">
            Manage and view all your product reviews
          </p>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {reviews.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              No reviews yet
            </h3>
            <p className="text-gray-600 mb-6">
              Start shopping and review products after delivery!
            </p>
            <Link
              to="/products"
              className="inline-block px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div
                key={review.id}
                className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex flex-col md:flex-row md:items-start gap-4">
                  {/* Product Image */}
                  {review.product && (
                    <Link
                      to={`/products/${review.product.id}`}
                      className="flex-shrink-0"
                    >
                      <img
                        src={
                          review.product.image_url ||
                          "https://via.placeholder.com/100"
                        }
                        alt={review.product.name}
                        className="w-24 h-24 object-cover rounded-lg"
                      />
                    </Link>
                  )}

                  {/* Review Content */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        {review.product && (
                          <Link
                            to={`/products/${review.product.id}`}
                            className="text-lg font-semibold text-gray-800 hover:text-primary-600"
                          >
                            {review.product.name}
                          </Link>
                        )}
                        <div className="mt-1 flex items-center gap-2">
                          {renderStars(review.rating)}
                          <span className="text-sm text-gray-500">
                            {new Date(review.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleDelete(review.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          aria-label="Delete review"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    {review.comment && (
                      <p className="text-gray-700 mt-3 whitespace-pre-wrap">
                        {review.comment}
                      </p>
                    )}

                    {review.updated_at &&
                      review.updated_at !== review.created_at && (
                        <p className="text-xs text-gray-500 mt-2">
                          Updated on{" "}
                          {new Date(review.updated_at).toLocaleDateString()}
                        </p>
                      )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyReviews;

