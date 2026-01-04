import { useState, useEffect } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import { adminCouponAPI } from "../../services/api";
import { MdAdd, MdEdit, MdDelete, MdLocalOffer, MdCheckCircle, MdCancel } from "react-icons/md";

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [formData, setFormData] = useState({
    code: "",
    description: "",
    discount_type: "percentage",
    discount_value: 0,
    min_purchase_amount: 0,
    max_discount_amount: null,
    usage_limit: null,
    user_limit: 1,
    valid_from: "",
    valid_until: "",
    is_active: true,
  });

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      const response = await adminCouponAPI.getAll();
      setCoupons(response.data);
    } catch (error) {
      console.error("Error fetching coupons:", error);
      alert(error.response?.data?.error || "Error fetching coupons");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCoupon) {
        await adminCouponAPI.update(editingCoupon.id, formData);
      } else {
        await adminCouponAPI.create(formData);
      }
      fetchCoupons();
      setShowModal(false);
      resetForm();
    } catch (error) {
      alert(error.response?.data?.error || "Error saving coupon");
    }
  };

  const handleEdit = (coupon) => {
    setEditingCoupon(coupon);
    // Convert ISO dates to local datetime-local format
    const validFrom = new Date(coupon.valid_from).toISOString().slice(0, 16);
    const validUntil = new Date(coupon.valid_until).toISOString().slice(0, 16);
    
    setFormData({
      code: coupon.code,
      description: coupon.description || "",
      discount_type: coupon.discount_type,
      discount_value: coupon.discount_value,
      min_purchase_amount: coupon.min_purchase_amount,
      max_discount_amount: coupon.max_discount_amount || "",
      usage_limit: coupon.usage_limit || "",
      user_limit: coupon.user_limit,
      valid_from: validFrom,
      valid_until: validUntil,
      is_active: coupon.is_active,
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this coupon?")) return;

    try {
      await adminCouponAPI.delete(id);
      fetchCoupons();
    } catch (error) {
      alert(error.response?.data?.error || "Error deleting coupon");
    }
  };

  const handleNewCoupon = () => {
    setEditingCoupon(null);
    resetForm();
    setShowModal(true);
  };

  const resetForm = () => {
    const now = new Date();
    const futureDate = new Date();
    futureDate.setMonth(futureDate.getMonth() + 1);
    
    setFormData({
      code: "",
      description: "",
      discount_type: "percentage",
      discount_value: 0,
      min_purchase_amount: 0,
      max_discount_amount: "",
      usage_limit: "",
      user_limit: 1,
      valid_from: now.toISOString().slice(0, 16),
      valid_until: futureDate.toISOString().slice(0, 16),
      is_active: true,
    });
  };

  const isCouponActive = (coupon) => {
    if (!coupon.is_active) return false;
    const now = new Date();
    const validFrom = new Date(coupon.valid_from);
    const validUntil = new Date(coupon.valid_until);
    return now >= validFrom && now <= validUntil;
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
              Coupons
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Manage discount coupons for your customers
            </p>
          </div>
          <button
            onClick={handleNewCoupon}
            className="flex items-center gap-2 px-4 py-2 bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition-colors"
          >
            <MdAdd className="text-xl" />
            Add Coupon
          </button>
        </div>

        {/* Coupons Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {coupons.map((coupon) => {
            const active = isCouponActive(coupon);
            return (
              <div
                key={coupon.id}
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
                        {coupon.code}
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
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          Used: {coupon.used_count}
                          {coupon.usage_limit ? ` / ${coupon.usage_limit}` : ""}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {coupon.description && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    {coupon.description}
                  </p>
                )}

                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Discount:
                    </span>
                    <span className="font-semibold text-brand-600 dark:text-brand-400">
                      {coupon.discount_type === "percentage"
                        ? `${coupon.discount_value}%`
                        : `Rs. ${coupon.discount_value}`}
                    </span>
                  </div>
                  {coupon.min_purchase_amount > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Min Purchase:
                      </span>
                      <span className="text-sm text-gray-900 dark:text-white">
                        Rs. {coupon.min_purchase_amount}
                      </span>
                    </div>
                  )}
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Valid: {new Date(coupon.valid_from).toLocaleDateString()} -{" "}
                    {new Date(coupon.valid_until).toLocaleDateString()}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(coupon)}
                    className="flex items-center gap-1 px-3 py-1.5 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    <MdEdit />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(coupon.id)}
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

        {coupons.length === 0 && (
          <div className="text-center py-12">
            <MdLocalOffer className="text-6xl text-gray-300 dark:text-gray-700 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">
              No coupons yet. Add your first coupon to get started!
            </p>
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                {editingCoupon ? "Edit Coupon" : "Add Coupon"}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Code *
                    </label>
                    <input
                      type="text"
                      value={formData.code}
                      onChange={(e) =>
                        setFormData({ ...formData, code: e.target.value.toUpperCase() })
                      }
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-brand-500 dark:bg-gray-800 dark:text-white"
                      required
                      disabled={!!editingCoupon}
                    />
                  </div>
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
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                        setFormData({ ...formData, discount_value: parseFloat(e.target.value) })
                      }
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-brand-500 dark:bg-gray-800 dark:text-white"
                      required
                    />
                    {formData.discount_type === "percentage" && (
                      <p className="text-xs text-gray-500 mt-1">0-100%</p>
                    )}
                  </div>
                  {formData.discount_type === "percentage" && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Max Discount Amount (Optional)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={formData.max_discount_amount || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            max_discount_amount: e.target.value ? parseFloat(e.target.value) : null,
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-brand-500 dark:bg-gray-800 dark:text-white"
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Usage Limit (Optional)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={formData.usage_limit || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          usage_limit: e.target.value ? parseInt(e.target.value) : null,
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-brand-500 dark:bg-gray-800 dark:text-white"
                      placeholder="Unlimited"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      User Limit
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={formData.user_limit}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          user_limit: parseInt(e.target.value),
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-brand-500 dark:bg-gray-800 dark:text-white"
                    />
                  </div>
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
                      setEditingCoupon(null);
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
                    {editingCoupon ? "Update" : "Create"}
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

export default AdminCoupons;

