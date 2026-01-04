import { useState, useEffect } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import { adminSaleAPI, productAPI } from "../../services/api";
import { MdAdd, MdEdit, MdDelete, MdLocalOffer, MdCheckCircle, MdCancel } from "react-icons/md";

const AdminSales = () => {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSale, setEditingSale] = useState(null);
  const [collections, setCollections] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    discount_type: "percentage",
    discount_value: 0,
    product_ids: [],
    collection_ids: [],
    min_purchase_amount: 0,
    valid_from: "",
    valid_until: "",
    is_active: true,
  });
  const [productIdsInput, setProductIdsInput] = useState("");
  const [collectionIdsInput, setCollectionIdsInput] = useState("");

  useEffect(() => {
    fetchSales();
    fetchCollections();
  }, []);

  const fetchSales = async () => {
    try {
      const response = await adminSaleAPI.getAll();
      setSales(response.data);
    } catch (error) {
      console.error("Error fetching sales:", error);
      alert(error.response?.data?.error || "Error fetching sales");
    } finally {
      setLoading(false);
    }
  };

  const fetchCollections = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/collections");
      const data = await response.json();
      setCollections(data);
    } catch (error) {
      console.error("Error fetching collections:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Parse product IDs and collection IDs from input
    const productIds = productIdsInput
      .split(",")
      .map((id) => parseInt(id.trim()))
      .filter((id) => !isNaN(id));
    const collectionIds = collectionIdsInput
      .split(",")
      .map((id) => parseInt(id.trim()))
      .filter((id) => !isNaN(id));

    const submitData = {
      ...formData,
      product_ids: productIds.length > 0 ? productIds : [],
      collection_ids: collectionIds.length > 0 ? collectionIds : [],
    };

    try {
      if (editingSale) {
        await adminSaleAPI.update(editingSale.id, submitData);
      } else {
        await adminSaleAPI.create(submitData);
      }
      fetchSales();
      setShowModal(false);
      resetForm();
    } catch (error) {
      alert(error.response?.data?.error || "Error saving sale");
    }
  };

  const handleEdit = (sale) => {
    setEditingSale(sale);
    // Convert ISO dates to local datetime-local format
    const validFrom = new Date(sale.valid_from).toISOString().slice(0, 16);
    const validUntil = new Date(sale.valid_until).toISOString().slice(0, 16);
    
    setFormData({
      name: sale.name,
      description: sale.description || "",
      discount_type: sale.discount_type,
      discount_value: sale.discount_value,
      product_ids: sale.product_ids || [],
      collection_ids: sale.collection_ids || [],
      min_purchase_amount: sale.min_purchase_amount,
      valid_from: validFrom,
      valid_until: validUntil,
      is_active: sale.is_active,
    });
    setProductIdsInput(sale.product_ids?.join(", ") || "");
    setCollectionIdsInput(sale.collection_ids?.join(", ") || "");
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this sale?")) return;

    try {
      await adminSaleAPI.delete(id);
      fetchSales();
    } catch (error) {
      alert(error.response?.data?.error || "Error deleting sale");
    }
  };

  const handleNewSale = () => {
    setEditingSale(null);
    resetForm();
    setShowModal(true);
  };

  const resetForm = () => {
    const now = new Date();
    const futureDate = new Date();
    futureDate.setMonth(futureDate.getMonth() + 1);
    
    setFormData({
      name: "",
      description: "",
      discount_type: "percentage",
      discount_value: 0,
      product_ids: [],
      collection_ids: [],
      min_purchase_amount: 0,
      valid_from: now.toISOString().slice(0, 16),
      valid_until: futureDate.toISOString().slice(0, 16),
      is_active: true,
    });
    setProductIdsInput("");
    setCollectionIdsInput("");
  };

  const isSaleActive = (sale) => {
    if (!sale.is_active) return false;
    const now = new Date();
    const validFrom = new Date(sale.valid_from);
    const validUntil = new Date(sale.valid_until);
    return now >= validFrom && now <= validUntil;
  };

  const getScopeDescription = (sale) => {
    if (sale.product_ids?.length > 0 && sale.collection_ids?.length > 0) {
      return `${sale.product_ids.length} products, ${sale.collection_ids.length} collections`;
    } else if (sale.product_ids?.length > 0) {
      return `${sale.product_ids.length} products`;
    } else if (sale.collection_ids?.length > 0) {
      return `${sale.collection_ids.length} collections`;
    }
    return "All products";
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
              Sales
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Manage promotional sales and discounts
            </p>
          </div>
          <button
            onClick={handleNewSale}
            className="flex items-center gap-2 px-4 py-2 bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition-colors"
          >
            <MdAdd className="text-xl" />
            Add Sale
          </button>
        </div>

        {/* Sales Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sales.map((sale) => {
            const active = isSaleActive(sale);
            return (
              <div
                key={sale.id}
                className={`bg-white dark:bg-gray-900 border rounded-xl p-6 hover:shadow-lg transition-shadow ${
                  active
                    ? "border-green-500 dark:border-green-500"
                    : "border-gray-200 dark:border-gray-800"
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-brand-100 dark:bg-brand-500/20 rounded-lg">
                      <MdLocalOffer className="text-2xl text-brand-500" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white text-lg">
                        {sale.name}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        {active ? (
                          <span className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
                            <MdCheckCircle />
                            Active
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                            <MdCancel />
                            Inactive
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {sale.description && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    {sale.description}
                  </p>
                )}

                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Discount:
                    </span>
                    <span className="font-semibold text-brand-600 dark:text-brand-400">
                      {sale.discount_type === "percentage"
                        ? `${sale.discount_value}%`
                        : `Rs. ${sale.discount_value}`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Scope:
                    </span>
                    <span className="text-sm text-gray-900 dark:text-white">
                      {getScopeDescription(sale)}
                    </span>
                  </div>
                  {sale.min_purchase_amount > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Min Purchase:
                      </span>
                      <span className="text-sm text-gray-900 dark:text-white">
                        Rs. {sale.min_purchase_amount}
                      </span>
                    </div>
                  )}
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Valid: {new Date(sale.valid_from).toLocaleDateString()} -{" "}
                    {new Date(sale.valid_until).toLocaleDateString()}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(sale)}
                    className="flex items-center gap-1 px-3 py-1.5 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    <MdEdit />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(sale.id)}
                    className="flex items-center gap-1 px-3 py-1.5 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                  >
                    <MdDelete />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {sales.length === 0 && (
          <div className="text-center py-12">
            <MdLocalOffer className="text-6xl text-gray-300 dark:text-gray-700 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">
              No sales yet. Add your first sale to get started!
            </p>
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                {editingSale ? "Edit Sale" : "Add Sale"}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Sale Name *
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Discount Type *
                    </label>
                    <select
                      value={formData.discount_type}
                      onChange={(e) =>
                        setFormData({ ...formData, discount_type: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-brand-500 dark:bg-gray-800 dark:text-white"
                      required
                    >
                      <option value="percentage">Percentage</option>
                      <option value="fixed">Fixed Amount</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Discount Value *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max={formData.discount_type === "percentage" ? 100 : undefined}
                      value={formData.discount_value}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          discount_value: parseFloat(e.target.value),
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-brand-500 dark:bg-gray-800 dark:text-white"
                      required
                    />
                    {formData.discount_type === "percentage" && (
                      <p className="text-xs text-gray-500 mt-1">0-100%</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Product IDs (Optional - comma separated, leave empty for all products)
                  </label>
                  <input
                    type="text"
                    value={productIdsInput}
                    onChange={(e) => setProductIdsInput(e.target.value)}
                    placeholder="e.g., 1, 2, 3"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-brand-500 dark:bg-gray-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Collection IDs (Optional - comma separated, leave empty for all collections)
                  </label>
                  <select
                    multiple
                    value={formData.collection_ids}
                    onChange={(e) => {
                      const selected = Array.from(
                        e.target.selectedOptions,
                        (option) => parseInt(option.value)
                      );
                      setFormData({ ...formData, collection_ids: selected });
                    }}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-brand-500 dark:bg-gray-800 dark:text-white"
                    size="4"
                  >
                    {collections.map((collection) => (
                      <option key={collection.id} value={collection.id}>
                        {collection.name}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Hold Ctrl/Cmd to select multiple collections
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Min Purchase Amount
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.min_purchase_amount}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        min_purchase_amount: parseFloat(e.target.value),
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-brand-500 dark:bg-gray-800 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Valid From *
                    </label>
                    <input
                      type="datetime-local"
                      value={formData.valid_from}
                      onChange={(e) =>
                        setFormData({ ...formData, valid_from: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-brand-500 dark:bg-gray-800 dark:text-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Valid Until *
                    </label>
                    <input
                      type="datetime-local"
                      value={formData.valid_until}
                      onChange={(e) =>
                        setFormData({ ...formData, valid_until: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-brand-500 dark:bg-gray-800 dark:text-white"
                      required
                    />
                  </div>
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

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="is_active"
                    checked={formData.is_active}
                    onChange={(e) =>
                      setFormData({ ...formData, is_active: e.target.checked })
                    }
                    className="w-4 h-4 text-brand-600 focus:ring-brand-500"
                  />
                  <label
                    htmlFor="is_active"
                    className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300"
                  >
                    Active
                  </label>
                </div>

                <div className="flex gap-2 justify-end pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setEditingSale(null);
                      resetForm();
                    }}
                    className="px-4 py-2 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-brand-500 text-white rounded-lg hover:bg-brand-600"
                  >
                    {editingSale ? "Update" : "Create"}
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

export default AdminSales;

