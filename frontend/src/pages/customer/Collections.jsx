import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles, Layers, ArrowRight, Package } from "lucide-react";

const Collections = () => {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCollections = async () => {
      try {
        const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
        const res = await fetch(`${API_URL}/api/collections`);
        if (!res.ok) {
          throw new Error(`Request failed with status ${res.status}`);
        }
        const data = await res.json();
        setCollections(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error fetching collections:", err);
        setError("Unable to load collections right now.");
      } finally {
        setLoading(false);
      }
    };

    fetchCollections();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white pb-16 pt-8">
      <div className="container mx-auto px-4">
        <div className="flex items-start justify-between flex-col gap-4 md:flex-row md:items-center md:gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white shadow-sm text-sm font-semibold text-purple-600">
              <Layers className="w-4 h-4" />
              Collections
            </div>
            <h1 className="mt-3 text-4xl md:text-5xl font-display font-bold text-gray-900">
              Discover by Collection
            </h1>
            <p className="mt-3 text-gray-600 max-w-2xl">
              Browse curated collections to find toys by themes, age ranges, and interests. Jump into a collection to see all matching products.
            </p>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-full shadow-lg hover:shadow-xl transition-transform hover:-translate-y-0.5"
          >
            View All Products
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading && (
          <div className="grid place-items-center py-12">
            <div className="flex items-center gap-2 text-gray-500">
              <Sparkles className="w-5 h-5 animate-spin" />
              Loading collections...
            </div>
          </div>
        )}

        {error && !loading && (
          <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 mb-6">
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {collections.length === 0 && (
              <div className="col-span-full text-center py-12 text-gray-500">
                No collections yet. Check back soon!
              </div>
            )}

            {collections.map((collection, index) => (
              <div
                key={collection.id}
                className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-white via-white to-purple-50 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="relative p-6 flex flex-col gap-4 h-full">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-pink-100 to-purple-100 text-purple-700 flex items-center justify-center text-xl font-semibold">
                        {collection.name?.charAt(0) || "C"}
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900">{collection.name}</h3>
                        <p className="text-sm text-gray-500">Curated picks for this theme</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Package className="w-4 h-4" />
                      {collection.product_count ?? collection.products?.length ?? "—"} items
                    </div>
                  </div>

                  <p className="text-gray-600 text-sm leading-relaxed line-clamp-3">
                    {collection.description || "Explore toys tailored to this collection."}
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-2">
                    <Link
                      to={`/products?collection_id=${collection.id}`}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-900 text-white text-sm font-semibold shadow-md hover:bg-gray-700 transition"
                    >
                      Browse collection
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <div className="text-xs text-gray-400">#{String(index + 1).padStart(2, "0")}</div>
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

export default Collections;
