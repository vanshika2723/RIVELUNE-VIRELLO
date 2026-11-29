
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Truck,
  Plus,
  Pencil,
  Trash2,
  MapPin,
  LoaderCircle,
  X,
  Save,
  Package,
  CheckCircle2,
  Globe,
  Clock,
  LayoutDashboard,
  ShoppingBag,
  CreditCard,
  Users,
  Ticket,
  Settings,
  Boxes,
  ChevronRight,
  Menu,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const menuItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/admin/dashboard" },
  { label: "Orders", icon: ShoppingBag, path: "/admin/orders" },
  { label: "Payments", icon: CreditCard, path: "/admin/payments" },
  { label: "Products", icon: Package, path: "/admin/products" },
  { label: "Inventory", icon: Boxes, path: "/admin/inventory" },
  { label: "Customers", icon: Users, path: "/admin/customers" },
  { label: "Coupons", icon: Ticket, path: "/admin/coupons" },
  { label: "Shipping", icon: Truck, path: "/admin/shipping" },
  { label: "Returns", icon: RefreshCw, path: "/admin/returns" },
];

function SidebarContent({ navigate, setSidebarOpen }) {
  return (
    <>
      <div className="flex h-[82px] items-center gap-3 border-b border-slate-100 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
          <ShoppingBag size={19} />
        </div>

        <div>
          <h1 className="text-[17px] font-bold tracking-[0.16em] text-slate-800">
            RIVELUNE
          </h1>
          <p className="text-[10px] font-medium tracking-[0.18em] text-slate-400">
            ADMIN WORKSPACE
          </p>
        </div>

        <button
          onClick={() => setSidebarOpen(false)}
          className="ml-auto rounded-lg p-1 text-slate-400 hover:bg-slate-100 lg:hidden"
        >
          <X size={18} />
        </button>
      </div>

      <div className="px-5 pb-2 pt-7">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          Workspace
        </p>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = item.label === "Shipping";

          return (
            <button
              key={item.label}
              onClick={() => {
                navigate(item.path);
                setSidebarOpen(false);
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-[13px] font-medium transition ${
                active
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon size={17} />
              {item.label}

              {active && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white" />
              )}
            </button>
          );
        })}
      </nav>

      <div className="m-4 rounded-2xl bg-slate-50 p-4">
        <p className="text-xs font-semibold text-slate-700">
          RIVELUNE Store
        </p>

        <p className="mt-1 text-[11px] leading-5 text-slate-400">
          Manage your store operations from one place.
        </p>

        <button
          onClick={() => {
            navigate("/admin/settings");
            setSidebarOpen(false);
          }}
          className="mt-3 flex w-full items-center gap-2 rounded-lg py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
        >
          <Settings size={15} />
          Settings
        </button>
      </div>
    </>
  );
}

const AdminShipping = () => {
  const navigate = useNavigate();

  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [form, setForm] = useState({
    zone_name: "",
    city: "",
    shipping_fee: "",
    free_shipping_minimum: "",
    delivery_min_days: 2,
    delivery_max_days: 5,
    status: "active",
  });

  const getHeaders = () => {
    const token = sessionStorage.getItem("rivelune_admin_token");

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  const fetchZones = async () => {
    try {
      setLoading(true);
      setError("");

      const token = sessionStorage.getItem("rivelune_admin_token");

      if (!token) {
        navigate("/admin/login");
        return;
      }

      const response = await fetch(`${API_URL}/admin/shipping`, {
        headers: getHeaders(),
      });

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        sessionStorage.removeItem("rivelune_admin_token");
        navigate("/admin/login");
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Failed to load shipping zones");
      }

      setZones(
        Array.isArray(data)
          ? data
          : data.zones || data.data || []
      );
    } catch (err) {
      setError(err.message || "Unable to load shipping zones.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchZones();
  }, []);

  const resetForm = () => {
    setForm({
      zone_name: "",
      city: "",
      shipping_fee: "",
      free_shipping_minimum: "",
      delivery_min_days: 2,
      delivery_max_days: 5,
      status: "active",
    });

    setEditingId(null);
    setShowForm(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleEdit = (zone) => {
    setForm({
      zone_name: zone.zone_name || "",
      city: zone.city || "",
      shipping_fee: zone.shipping_fee ?? "",
      free_shipping_minimum: zone.free_shipping_minimum ?? "",
      delivery_min_days: zone.delivery_min_days ?? 2,
      delivery_max_days: zone.delivery_max_days ?? 5,
      status: zone.status || "active",
    });

    setEditingId(zone.id);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (Number(form.delivery_min_days) < 1) {
      setError("Minimum delivery days must be at least 1.");
      return;
    }

    if (Number(form.delivery_max_days) < 1) {
      setError("Maximum delivery days must be at least 1.");
      return;
    }

    if (
      Number(form.delivery_min_days) >
      Number(form.delivery_max_days)
    ) {
      setError(
        "Minimum delivery days cannot exceed maximum delivery days."
      );
      return;
    }

    if (Number(form.shipping_fee) < 0) {
      setError("Shipping fee cannot be negative.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const url = editingId
        ? `${API_URL}/admin/shipping/${editingId}`
        : `${API_URL}/admin/shipping`;

      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: getHeaders(),
        body: JSON.stringify({
          ...form,
          shipping_fee: Number(form.shipping_fee),
          free_shipping_minimum: Number(
            form.free_shipping_minimum || 0
          ),
          delivery_min_days: Number(form.delivery_min_days),
          delivery_max_days: Number(form.delivery_max_days),
        }),
      });

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        sessionStorage.removeItem("rivelune_admin_token");
        navigate("/admin/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to save shipping zone"
        );
      }

      setSuccess(
        data.message || "Shipping zone saved successfully"
      );

      resetForm();
      await fetchZones();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this shipping zone?"
      )
    ) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/admin/shipping/${id}`,
        {
          method: "DELETE",
          headers: getHeaders(),
        }
      );

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        sessionStorage.removeItem("rivelune_admin_token");
        navigate("/admin/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to delete shipping zone"
        );
      }

      setSuccess(
        data.message || "Shipping zone deleted successfully"
      );

      await fetchZones();
    } catch (err) {
      setError(err.message);
    }
  };

  const activeZones = zones.filter(
    (zone) => zone.status === "active"
  );

  const freeShippingZones = zones.filter(
    (zone) => Number(zone.free_shipping_minimum) > 0
  );

  const formatCurrency = (amount) =>
    `PKR ${Number(amount || 0).toLocaleString("en-PK")}`;

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-slate-100 placeholder:text-slate-400";

  return (
    <div className="min-h-screen bg-[#f8f9fc] text-slate-800">
      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
        />
      )}

      {/* DESKTOP SIDEBAR */}
      <aside className="fixed left-0 top-0 z-30 hidden h-screen w-[255px] flex-col border-r border-slate-200 bg-white lg:flex">
        <SidebarContent
          navigate={navigate}
          setSidebarOpen={setSidebarOpen}
        />
      </aside>

      {/* MOBILE SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-slate-200 bg-white shadow-xl transition-transform duration-300 lg:hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <SidebarContent
          navigate={navigate}
          setSidebarOpen={setSidebarOpen}
        />
      </aside>

      {/* MAIN CONTENT */}
      <main className="min-h-screen lg:ml-[255px]">
        {/* TOPBAR */}
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md sm:px-7">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 lg:hidden"
            >
              <Menu size={18} />
            </button>

            <button
              onClick={() => navigate("/admin/dashboard")}
              className="hidden rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50 sm:block"
            >
              <ArrowLeft size={17} />
            </button>

            <div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <span>Admin</span>
                <ChevronRight size={12} />
                <span className="font-medium text-slate-800">
                  Shipping
                </span>
              </div>

              <h2 className="mt-1 text-[17px] font-semibold text-slate-800">
                Shipping Management
              </h2>
            </div>
          </div>

          <button
            onClick={fetchZones}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 sm:px-4"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin" : ""}
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </header>

        <div className="mx-auto max-w-[1500px] space-y-7 p-4 sm:p-7">
          {/* PAGE HEADER */}
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                <Globe size={14} />
                Store Configuration
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Shipping Settings
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Manage delivery zones, shipping fees and delivery estimates.
              </p>
            </div>

            <button
              onClick={() => {
                resetForm();
                setShowForm(true);
                setError("");
                setSuccess("");
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700"
            >
              <Plus size={18} />
              Add Shipping Zone
            </button>
          </div>

          {/* ALERTS */}
          {error && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              <span>{error}</span>
              <button onClick={() => setError("")}>
                <X size={17} />
              </button>
            </div>
          )}

          {success && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              <span>{success}</span>
              <button onClick={() => setSuccess("")}>
                <X size={17} />
              </button>
            </div>
          )}

          {/* STATISTICS */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">
                    Total Shipping Zones
                  </p>
                  <h2 className="mt-2 text-3xl font-bold text-slate-900">
                    {zones.length}
                  </h2>
                </div>

                <div className="rounded-xl bg-slate-100 p-3 text-slate-700">
                  <Truck size={23} />
                </div>
              </div>

              <p className="mt-3 text-xs text-slate-400">
                Configured delivery regions
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">
                    Active Zones
                  </p>
                  <h2 className="mt-2 text-3xl font-bold text-slate-900">
                    {activeZones.length}
                  </h2>
                </div>

                <div className="rounded-xl bg-slate-100 p-3 text-slate-700">
                  <CheckCircle2 size={23} />
                </div>
              </div>

              <p className="mt-3 text-xs text-slate-400">
                Currently available delivery zones
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:col-span-2 xl:col-span-1">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">
                    Free Shipping Zones
                  </p>
                  <h2 className="mt-2 text-3xl font-bold text-slate-900">
                    {freeShippingZones.length}
                  </h2>
                </div>

                <div className="rounded-xl bg-slate-100 p-3 text-slate-700">
                  <Package size={23} />
                </div>
              </div>

              <p className="mt-3 text-xs text-slate-400">
                Zones with free shipping threshold
              </p>
            </div>
          </div>

          {/* ADD / EDIT FORM */}
          {showForm && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-7">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {editingId
                      ? "Edit Shipping Zone"
                      : "Create Shipping Zone"}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Configure delivery charges and estimated delivery times.
                  </p>
                </div>

                <button
                  onClick={resetForm}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-5 sm:p-7">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Zone Name *
                    </label>
                    <input
                      type="text"
                      name="zone_name"
                      value={form.zone_name}
                      onChange={handleChange}
                      placeholder="e.g. Karachi Zone"
                      className={inputClass}
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      City *
                    </label>
                    <input
                      type="text"
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      placeholder="e.g. Karachi"
                      className={inputClass}
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Shipping Fee (PKR) *
                    </label>
                    <input
                      type="number"
                      name="shipping_fee"
                      min="0"
                      value={form.shipping_fee}
                      onChange={handleChange}
                      placeholder="250"
                      className={inputClass}
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Free Shipping Minimum (PKR)
                    </label>
                    <input
                      type="number"
                      name="free_shipping_minimum"
                      min="0"
                      value={form.free_shipping_minimum}
                      onChange={handleChange}
                      placeholder="5000"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Minimum Delivery Days *
                    </label>
                    <input
                      type="number"
                      name="delivery_min_days"
                      min="1"
                      value={form.delivery_min_days}
                      onChange={handleChange}
                      className={inputClass}
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Maximum Delivery Days *
                    </label>
                    <input
                      type="number"
                      name="delivery_max_days"
                      min="1"
                      value={form.delivery_max_days}
                      onChange={handleChange}
                      className={inputClass}
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Status
                    </label>
                    <select
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                <div className="mt-7 flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? (
                      <LoaderCircle
                        size={17}
                        className="animate-spin"
                      />
                    ) : (
                      <Save size={17} />
                    )}

                    {saving
                      ? "Saving..."
                      : editingId
                      ? "Update Zone"
                      : "Save Zone"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* SHIPPING ZONES TABLE */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:px-7">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Delivery Zones
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  All configured shipping locations
                </p>
              </div>

              <span className="w-fit rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                {zones.length} Zones
              </span>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center gap-3 py-16 text-slate-400">
                <LoaderCircle
                  size={28}
                  className="animate-spin text-slate-700"
                />
                <p className="text-sm">Loading shipping zones...</p>
              </div>
            ) : zones.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                <div className="mb-4 rounded-2xl bg-slate-100 p-4 text-slate-700">
                  <Truck size={30} />
                </div>

                <h3 className="text-base font-semibold text-slate-800">
                  No shipping zones yet
                </h3>

                <p className="mt-1 max-w-sm text-sm text-slate-500">
                  Create your first delivery zone to configure shipping charges.
                </p>

                <button
                  onClick={() => setShowForm(true)}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
                >
                  <Plus size={16} />
                  Add First Zone
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left">
                  <thead className="bg-slate-50">
                    <tr className="text-[11px] uppercase tracking-wider text-slate-500">
                      <th className="px-6 py-4 font-semibold">Zone</th>
                      <th className="px-6 py-4 font-semibold">
                        Shipping Fee
                      </th>
                      <th className="px-6 py-4 font-semibold">
                        Free Shipping
                      </th>
                      <th className="px-6 py-4 font-semibold">
                        Delivery Time
                      </th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                      <th className="px-6 py-4 text-right font-semibold">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {zones.map((zone) => (
                      <tr
                        key={zone.id}
                        className="transition hover:bg-slate-50/80"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                              <MapPin size={17} />
                            </div>

                            <div>
                              <p className="text-sm font-semibold text-slate-800">
                                {zone.zone_name}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-500">
                                {zone.city}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                          {formatCurrency(zone.shipping_fee)}
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          {Number(zone.free_shipping_minimum) > 0
                            ? `Above ${formatCurrency(
                                zone.free_shipping_minimum
                              )}`
                            : "Not configured"}
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Clock
                              size={15}
                              className="text-slate-400"
                            />
                            {zone.delivery_min_days}–
                            {zone.delivery_max_days} days
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                              zone.status === "active"
                                ? "bg-emerald-50 text-emerald-600"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {zone.status}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleEdit(zone)}
                              title="Edit zone"
                              className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              onClick={() => handleDelete(zone.id)}
                              title="Delete zone"
                              className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-500"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* FOOTER NOTE */}
          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <Truck size={18} className="mt-0.5 shrink-0 text-slate-600" />

            <p className="text-xs leading-5 text-slate-600">
              Shipping charges and delivery estimates are configured per
              zone. Inactive zones will not be available for active delivery
              operations.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
            <p className="text-[11px] text-slate-400">
              RIVELUNE Admin Workspace
            </p>
            <p className="text-[11px] text-slate-400">
              Shipping Management
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminShipping;
