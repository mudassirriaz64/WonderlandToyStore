import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import {
  MdAdd,
  MdSearch,
  MdEdit,
  MdDelete,
  MdStar,
  MdChevronLeft,
  MdChevronRight,
} from "react-icons/md";
import axios from "axios";

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentImages, setCurrentImages] = useState({});

  useEffect(() => {
    fetchProducts();
  }, [searchTerm]);

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem("admin_token");
      const response = await axios.get(
        "http://localhost:5000/api/admin/products",
        {
          headers: { Authorization: `Bearer ${token}` },
          params: { search: searchTerm },
        }
      );
      setProducts(response.data.products || response.data);

      // Initialize current image index for each product
      const imageIndexes = {};
      (response.data.products || response.data).forEach((product) => {
        imageIndexes[product.id] = 0;
      });
      setCurrentImages(imageIndexes);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (productId) => {
    if (!window.confirm("Are you sure you want to delete this product?"))
      return;

    try {
      const token = localStorage.getItem("admin_token");
      await axios.delete(
        `http://localhost:5000/api/admin/products/${productId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      fetchProducts();
    } catch (error) {
      console.error("Error deleting product:", error);
      alert("Failed to delete product");
    }
  };

  const getAllImages = (product) => {
    const images = [product.image_url];
    if (product.additional_images && product.additional_images.length > 0) {
      images.push(...product.additional_images);
    }
    return images.filter((img) => img); // Filter out empty strings
  };

  const nextImage = (productId, e) => {
    e.preventDefault();
    e.stopPropagation();
    const product = products.find((p) => p.id === productId);
    const allImages = getAllImages(product);
    setCurrentImages((prev) => ({
      ...prev,
      [productId]: (prev[productId] + 1) % allImages.length,
    }));
  };

  const prevImage = (productId, e) => {
    e.preventDefault();
    e.stopPropagation();
    const product = products.find((p) => p.id === productId);
    const allImages = getAllImages(product);
    setCurrentImages((prev) => ({
      ...prev,
      [productId]: (prev[productId] - 1 + allImages.length) % allImages.length,
    }));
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

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Products
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Manage your product inventory
            </p>
          </div>
          <Link
            to="/admin/products/new"
            className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600"
          >
            <MdAdd className="w-5 h-5" />
            Add Product
          </Link>
        </div>

        {/* Search */}
        <div className="relative">
          <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search products..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => {
            const allImages = getAllImages(product);
            const currentIndex = currentImages[product.id] || 0;
            const hasMultipleImages = allImages.length > 1;

            return (
              <Link
                key={product.id}
                to={`/admin/products/detail/${product.id}`}
                className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden hover:shadow-lg transition-shadow group block"
              >
                {/* Product Image */}
                <div className="relative aspect-square overflow-hidden bg-gray-100 dark:bg-gray-800">
                  <img
                    src={
                      allImages[currentIndex] ||
                      "https://via.placeholder.com/300"
                    }
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />

                  {/* Featured Badge */}
                  {product.is_featured && (
                    <div className="absolute top-3 left-3">
                      <span className="bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                        <MdStar className="text-sm" />
                        Featured
                      </span>
                    </div>
                  )}

                  {/* Image Navigation Arrows */}
                  {hasMultipleImages && (
                    <>
                      <button
                        onClick={(e) => prevImage(product.id, e)}
                        className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 dark:bg-gray-900/90 p-2 rounded-full shadow-lg hover:bg-white dark:hover:bg-gray-900 transition-all opacity-0 group-hover:opacity-100"
                      >
                        <MdChevronLeft className="text-xl text-gray-800 dark:text-white" />
                      </button>
                      <button
                        onClick={(e) => nextImage(product.id, e)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 dark:bg-gray-900/90 p-2 rounded-full shadow-lg hover:bg-white dark:hover:bg-gray-900 transition-all opacity-0 group-hover:opacity-100"
                      >
                        <MdChevronRight className="text-xl text-gray-800 dark:text-white" />
                      </button>

                      {/* Image Dots */}
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                        {allImages.map((_, index) => (
                          <div
                            key={index}
                            className={`h-1.5 rounded-full transition-all ${
                              index === currentIndex
                                ? "w-6 bg-white"
                                : "w-1.5 bg-white/50"
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  )}

                  {/* Out of Stock Overlay */}
                  {product.stock_quantity === 0 && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <span className="bg-gray-900 text-white px-4 py-2 rounded-lg font-semibold">
                        Out of Stock
                      </span>
                    </div>
                  )}
                </div>

                {/* Product Info */}
                <div className="p-4">
                  {/* Category */}
                  {product.collection_name && (
                    <p className="text-xs font-semibold text-white dark:text-white uppercase tracking-wider mb-2">
                      {product.collection_name}
                    </p>
                  )}

                  {/* Product Name */}
                  <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-2 line-clamp-1">
                    {product.name}
                  </h3>

                  {/* Description */}
                  {product.description && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                      {product.description}
                    </p>
                  )}

                  {/* Price and Stock */}
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-xl font-bold text-gray-900 dark:text-white">
                      <span className="text-sm">from</span> Rs.{" "}
                      {product.price.toFixed(2)}
                    </p>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        product.stock_quantity > 50
                          ? "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400"
                          : product.stock_quantity > 10
                          ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400"
                          : "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400"
                      }`}
                    >
                      {product.stock_quantity} in stock
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <Link
                      to={`/admin/products/edit/${product.id}`}
                      className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium"
                    >
                      <MdEdit />
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(product.id)}
                      className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
                    >
                      <MdDelete />
                      Delete
                    </button>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Empty State */}
        {products.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-600 dark:text-gray-400">
              No products found. Add your first product to get started!
            </p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminProducts;
