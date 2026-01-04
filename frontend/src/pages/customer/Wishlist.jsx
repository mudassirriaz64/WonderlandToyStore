import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import { useWishlist } from "../../context/WishlistContext";
import { useCart } from "../../context/CartContext";
import ButtonHoverTopFlip from "../../components/common/ButtonHoverTopFlip";

const Wishlist = () => {
  const { items, loading, fetchWishlist, remove, clear } = useWishlist();
  const { addToCart } = useCart();
  const [actioning, setActioning] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchWishlist();
  }, []);

  const moveToCart = async (item) => {
    if (!item?.product_id) return;
    setActioning(true);
    await addToCart(item.product_id, 1);
    await remove(item.id);
    setActioning(false);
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
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-display font-bold text-gray-800 flex items-center gap-2">
              <Heart className="w-7 h-7 text-primary-600" />
              Wishlist
            </h1>
            <p className="text-gray-600">Save toys you love and add them to cart when ready.</p>
          </div>
          {items.length > 0 && (
            <button
              onClick={clear}
              className="text-sm text-red-600 hover:text-red-700 flex items-center gap-1"
              disabled={actioning}
            >
              <Trash2 className="w-4 h-4" /> Clear all
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
            <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Your wishlist is empty</h3>
            <p className="text-gray-600 mb-6">Browse products and tap the heart to save them for later.</p>
            <ButtonHoverTopFlip onClick={() => navigate('/products')}>Browse Products</ButtonHoverTopFlip>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <div key={item.id} className="card overflow-hidden group flex flex-col">
                <Link to={`/products/${item.product_id}`} className="block">
                  <div className="aspect-square bg-gray-100 overflow-hidden">
                    <img
                      src={item.product?.image_url || 'https://via.placeholder.com/300'}
                      alt={item.product?.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4 space-y-1">
                    <p className="text-sm text-gray-500">{item.product?.collection_name}</p>
                    <h3 className="font-semibold text-lg text-gray-800 line-clamp-2">{item.product?.name}</h3>
                    <p className="text-primary-600 font-bold text-xl">Rs. {item.product?.price?.toFixed(2)}</p>
                  </div>
                </Link>
                <div className="p-4 pt-0 flex items-center justify-between gap-2 mt-auto">
                  <ButtonHoverTopFlip
                    onClick={() => moveToCart(item)}
                    disabled={actioning}
                    className="flex-1"
                  >
                    <ShoppingCart className="w-4 h-4 mr-2" /> Move to Cart
                  </ButtonHoverTopFlip>
                  <button
                    onClick={() => remove(item.id)}
                    className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"
                    aria-label="Remove from wishlist"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Wishlist;
