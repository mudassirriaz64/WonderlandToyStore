import { useState, useEffect } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import axios from "axios";
import { MdAdd, MdEdit, MdDelete, MdFolder } from "react-icons/md";

const AdminCollections = () => {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCollection, setEditingCollection] = useState(null);
  const [formData, setFormData] = useState({ name: "", description: "" });

  // Icon mapping based on collection name
  const getCollectionIcon = (name) => {
    const iconMap = {
      "Action Toys And Figures": "🦸",
      "Cars, Trains And Planes": "🚗",
      "Fashion And Dolls": "👧",
      "Electronic And Educational Toys": "🤖",
      "Lego And Bricks": "🧱",
      "Arts & Crafts Learning Toys": "🎨",
      "Games, Puzzles And Books": "🧩",
      "Stuff Toys": "🧸",
      "Outdoor And Sports": "⚽",
      "Baby And Baby Accessories": "👶",
    };
    return iconMap[name] || "📦";
  };

  useEffect(() => {
    fetchCollections();
  }, []);

  const fetchCollections = async () => {
    try {
      const token = localStorage.getItem("admin_token");
      const response = await axios.get(
        "http://localhost:5000/api/admin/collections",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setCollections(response.data);
    } catch (error) {
      console.error("Error fetching collections:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("admin_token");

    try {
      if (editingCollection) {
        await axios.put(
          `http://localhost:5000/api/admin/collections/${editingCollection.id}`,
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else {
        await axios.post(
          "http://localhost:5000/api/admin/collections",
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }
      fetchCollections();
      setShowModal(false);
      setFormData({ name: "", description: "" });
      setEditingCollection(null);
    } catch (error) {
      alert(error.response?.data?.error || "Error saving collection");
    }
  };

  const handleEdit = (collection) => {
    setEditingCollection(collection);
    setFormData({
      name: collection.name,
      description: collection.description || "",
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this collection?")) return;

    const token = localStorage.getItem("admin_token");
    try {
      await axios.delete(`http://localhost:5000/api/admin/collections/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchCollections();
    } catch (error) {
      alert(error.response?.data?.error || "Error deleting collection");
    }
  };

  const handleNewCollection = () => {
    setEditingCollection(null);
    setFormData({ name: "", description: "" });
    setShowModal(true);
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
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Collections
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Manage product collections for your toy store
            </p>
          </div>
          <button
            onClick={handleNewCollection}
            className="flex items-center gap-2 px-4 py-2 bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition-colors"
          >
            <MdAdd className="text-xl" />
            Add Collection
          </button>
        </div>

        {/* Collections Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {collections.map((collection) => (
            <div
              key={collection.id}
              className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-brand-100 dark:bg-brand-500/20 rounded-lg">
                    <span className="text-2xl">
                      {getCollectionIcon(collection.name)}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {collection.name}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {collection.product_count} products
                    </p>
                  </div>
                </div>
              </div>
              {collection.description && (
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  {collection.description}
                </p>
              )}
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(collection)}
                  className="flex items-center gap-1 px-3 py-1.5 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  <MdEdit />
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(collection.id)}
                  className="flex items-center gap-1 px-3 py-1.5 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                >
                  <MdDelete />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {collections.length === 0 && (
          <div className="text-center py-12">
            <MdFolder className="text-6xl text-gray-300 dark:text-gray-700 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">
              No collections yet. Add your first collection to get started!
            </p>
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-md">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                {editingCollection ? "Edit Collection" : "Add Collection"}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Collection Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-brand-500 dark:bg-gray-800 dark:text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-brand-500 dark:bg-gray-800 dark:text-white"
                    rows="3"
                  />
                </div>
                <div className="flex gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setEditingCollection(null);
                      setFormData({ name: "", description: "" });
                    }}
                    className="px-4 py-2 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-brand-500 text-white rounded-lg hover:bg-brand-600"
                  >
                    {editingCollection ? "Update" : "Create"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminCollections;
