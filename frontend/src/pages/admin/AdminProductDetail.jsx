import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import {
  MdArrowBack,
  MdEdit,
  MdDelete,
  MdStar,
  MdChevronLeft,
  MdChevronRight,
} from "react-icons/md";
import axios from "axios";

const AdminProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const token = localStorage.getItem("admin_token");
      const response = await axios.get(
        `http://localhost:5000/api/admin/products/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setProduct(response.data);
    } catch (error) {
      console.error("Error fetching product:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this product?"))
      return;

    try {
      const token = localStorage.getItem("admin_token");
      await axios.delete(
        `http://localhost:5000/api/admin/products/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      navigate("/admin/products");
    } catch (error) {
      console.error("Error deleting product:", error);
      alert("Failed to delete product");
    }
  };

  const getAllImages = () => {
    if (!product) return [];
    const images = [product.image_url];
    if (product.additional_images && product.additional_images.length > 0) {
      images.push(...product.additional_images);
    }
    return images.filter((img) => img);
  };

  const nextImage = () => {
    const allImages = getAllImages();
    setCurrentImageIndex((prev) => (prev + 1) % allImages.length);
  };

  const prevImage = () => {
    const allImages = getAllImages();
    setCurrentImageIndex(
      (prev) => (prev - 1 + allImages.length) % allImages.length
    );
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-500"></div>
        </div>
      </AdminLayout>
    );
  }

  if (!product) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center h-96">
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Product not found
          </p>
          <Link
            to="/admin/products"
            className="text-brand-500 hover:text-brand-600"
          >
            Back to Products
          </Link>
        </div>
      </AdminLayout>
    );
  }

  const allImages = getAllImages();
  const hasMultipleImages = allImages.length > 1;

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              to="/admin/products"
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <MdArrowBack className="w-6 h-6 text-gray-600 dark:text-gray-400" />
            </Link>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                {product.name}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Product Details
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Link
              to={`/admin/products/edit/${product.id}`}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-600"
            >
              <MdEdit className="w-5 h-5" />
              Edit
            </Link>
            <button
              onClick={handleDelete}
              className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-red-600"
            >
              <MdDelete className="w-5 h-5" />
              Delete
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Image Section */}
          <div className="space-y-4">
            <div className="relative aspect-square overflow-hidden bg-gray-100 dark:bg-gray-800 rounded-xl">
              <img
                src={allImages[currentImageIndex] || "https://via.placeholder.com/500"}
                alt={product.name}
                className="w-full h-full object-cover"
              />

              {/* Featured Badge */}
              {product.is_featured && (
                <div className="absolute top-4 left-4">
                  <span className="bg-red-500 text-white text-sm font-bold px-4 py-2 rounded-full flex items-center gap-2">
                    <MdStar className="text-lg" />
                    Featured
                  </span>
                </div>
              )}

              {/* Image Navigation */}
              {hasMultipleImages && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 dark:bg-gray-900/90 p-3 rounded-full shadow-lg hover:bg-white dark:hover:bg-gray-900 transition-all"
                  >
                    <MdChevronLeft className="text-2xl text-gray-800 dark:text-white" />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 dark:bg-gray-900/90 p-3 rounded-full shadow-lg hover:bg-white dark:hover:bg-gray-900 transition-all"
                  >
                    <MdChevronRight className="text-2xl text-gray-800 dark:text-white" />
                  </button>

                  {/* Image Dots */}
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                    {allImages.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentImageIndex(index)}
                        className={`h-2 rounded-full transition-all ${
                          index === currentImageIndex
                            ? "w-8 bg-white"
                            : "w-2 bg-white/50"
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}

              {/* Out of Stock Overlay */}
              {product.stock_quantity === 0 && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                  <span className="bg-gray-900 text-white px-6 py-3 rounded-lg font-semibold text-lg">
                    Out of Stock
                  </span>
                </div>
              )}
            </div>

            {/* Thumbnail Gallery */}
            {hasMultipleImages && (
              <div className="grid grid-cols-5 gap-2">
                {allImages.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`aspect-square overflow-hidden rounded-lg border-2 transition-all ${
                      index === currentImageIndex
                        ? "border-brand-500"
                        : "border-gray-200 dark:border-gray-700 hover:border-gray-400"
                    }`}
                  >
                    <img
                      src={img || "https://via.placeholder.com/100"}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details Section */}
          <div className="space-y-6">
            {/* Collection */}
            {product.collection_name && (
              <div>
                <span className="inline-block px-4 py-2 bg-brand-500 text-white text-sm font-semibold rounded-full uppercase tracking-wide">
                  {product.collection_name}
                </span>
              </div>
            )}

            {/* Price */}
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                Price
              </p>
              <p className="text-4xl font-bold text-gray-900 dark:text-white">
                Rs. {product.price.toFixed(2)}
              </p>
            </div>

            {/* Stock */}
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                Stock Status
              </p>
              <div className="flex items-center gap-3">
                <span
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${
                    product.stock_quantity > 50
                      ? "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400"
                      : product.stock_quantity > 10
                      ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400"
                      : product.stock_quantity > 0
                      ? "bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400"
                      : "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400"
                  }`}
                >
                  {product.stock_quantity > 0
                    ? `${product.stock_quantity} units in stock`
                    : "Out of Stock"}
                </span>
              </div>
            </div>

            {/* Description */}
            {product.description && (
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                  Description
                </p>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  {product.description}
                </p>
              </div>
            )}

            {/* Product Info Grid */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                  Product ID
                </p>
                <p className="text-gray-900 dark:text-white font-medium">
                  #{product.id}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                  Featured
                </p>
                <p className="text-gray-900 dark:text-white font-medium">
                  {product.is_featured ? "Yes" : "No"}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                  Total Images
                </p>
                <p className="text-gray-900 dark:text-white font-medium">
                  {allImages.length}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                  Status
                </p>
                <p className="text-gray-900 dark:text-white font-medium">
                  {product.stock_quantity > 0 ? "Active" : "Inactive"}
                </p>
              </div>
            </div>

            {/* Image URLs */}
            {allImages.length > 0 && (
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                  Image URLs
                </p>
                <div className="space-y-2">
                  {allImages.map((img, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg"
                    >
                      <span className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                        {index === 0 ? "Main" : `Alt ${index}`}:
                      </span>
                      <a
                        href={img}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-brand-500 hover:text-brand-600 truncate flex-1"
                      >
                        {img}
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminProductDetail;
