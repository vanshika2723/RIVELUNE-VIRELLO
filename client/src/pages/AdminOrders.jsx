import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingBag,
  CreditCard,
  Package,
  Users,
  Ticket,
  Settings,
  Boxes,
  Search,
  RefreshCw,
  ArrowLeft,
  ChevronRight,
  Eye,
  X,
  Clock,
  CheckCircle2,
  Truck,
  LoaderCircle,
  Save,
  Store,
  Menu,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const formatPrice = (price) =>
  `PKR ${Number(price || 0).toLocaleString("en-PK")}`;

const formatDate = (date) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const statusStyles = {
  "Pending Confirmation":
    "bg-amber-50 text-amber-700 border-amber-200",

  Confirmed:
    "bg-sky-50 text-sky-700 border-sky-200",

  Processing:
    "bg-violet-50 text-violet-700 border-violet-200",

  Dispatched:
    "bg-indigo-50 text-indigo-700 border-indigo-200",

  "Out for Delivery":
    "bg-orange-50 text-orange-700 border-orange-200",

  Delivered:
    "bg-emerald-50 text-emerald-700 border-emerald-200",

  Cancelled:
    "bg-red-50 text-red-700 border-red-200",

  Returned:
    "bg-rose-50 text-rose-700 border-rose-200",

  "Payment Verification Pending":
    "bg-amber-50 text-amber-700 border-amber-200",

  "Payment Verified":
    "bg-emerald-50 text-emerald-700 border-emerald-200",

  "Payment Rejected":
    "bg-red-50 text-red-700 border-red-200",
};

const orderStatuses = [
  "Pending Confirmation",
  "Confirmed",
  "Processing",
  "Dispatched",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
  "Returned",
];

const navigationItems = [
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

function AdminOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [error, setError] = useState("");

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Status update states
  const [newStatus, setNewStatus] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [statusError, setStatusError] = useState("");

  // Courier tracking states
  const [courierName, setCourierName] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [trackingUrl, setTrackingUrl] = useState("");
  const [savingTracking, setSavingTracking] = useState(false);
  const [trackingMessage, setTrackingMessage] = useState("");
  const [trackingError, setTrackingError] = useState("");

  const getToken = () =>
    sessionStorage.getItem("rivelune_admin_token");

  // ==========================================
  // FETCH ORDERS
  // ==========================================

  const fetchOrders = async () => {
    try {
      setError("");

      const token = getToken();

      const response = await fetch(`${API_URL}/admin/orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        sessionStorage.removeItem("rivelune_admin_token");
        navigate("/admin/login");
        return [];
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to load orders."
        );
      }

      const fetchedOrders = data.orders || [];

      setOrders(fetchedOrders);

      return fetchedOrders;
    } catch (err) {
      setError(err.message || "Unable to fetch orders.");
      return [];
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // ==========================================
  // SELECTED ORDER EFFECT
  // ==========================================

  useEffect(() => {
    if (selectedOrder) {
      setNewStatus(
        selectedOrder.order_status || "Pending Confirmation"
      );

      setCourierName(selectedOrder.courier_name || "");
      setTrackingNumber(selectedOrder.tracking_number || "");
      setTrackingUrl(selectedOrder.tracking_url || "");

      setStatusMessage("");
      setStatusError("");
      setTrackingMessage("");
      setTrackingError("");
    }
  }, [selectedOrder?.id, selectedOrder?.order_status]);

  // ==========================================
  // UPDATE ORDER STATUS
  // ==========================================

  const handleStatusUpdate = async () => {
    if (!selectedOrder || !newStatus) return;

    if (newStatus === selectedOrder.order_status) {
      setStatusError("Please select a different status.");
      return;
    }

    try {
      setUpdatingStatus(true);
      setStatusMessage("");
      setStatusError("");

      const token = getToken();

      const response = await fetch(
        `${API_URL}/admin/orders/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            orderId: selectedOrder.id,
            status: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        sessionStorage.removeItem("rivelune_admin_token");
        navigate("/admin/login");
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to update order status."
        );
      }

      const updatedOrders = await fetchOrders();

      const updatedOrder = updatedOrders.find(
        (order) => order.id === selectedOrder.id
      );

      if (updatedOrder) {
        setSelectedOrder(updatedOrder);
        setNewStatus(updatedOrder.order_status);
      } else {
        setSelectedOrder((prev) => ({
          ...prev,
          order_status: newStatus,
        }));
      }

      setStatusMessage(
        data.message || "Order status updated successfully!"
      );
    } catch (err) {
      setStatusError(
        err.message || "Unable to update order status."
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  // ==========================================
  // SAVE COURIER TRACKING
  // ==========================================

  const handleCourierTrackingUpdate = async () => {
    if (!selectedOrder) return;

    if (!courierName.trim() || !trackingNumber.trim()) {
      setTrackingError(
        "Courier name and tracking number are required."
      );
      return;
    }

    if (
      trackingUrl.trim() &&
      !/^https?:\/\/.+/i.test(trackingUrl.trim())
    ) {
      setTrackingError("Please enter a valid tracking URL.");
      return;
    }

    try {
      setSavingTracking(true);
      setTrackingMessage("");
      setTrackingError("");

      const token = getToken();

      const response = await fetch(
        `${API_URL}/orders/admin/courier-tracking`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            orderId: selectedOrder.id,
            courier_name: courierName.trim(),
            tracking_number: trackingNumber.trim(),
            tracking_url: trackingUrl.trim(),
          }),
        }
      );

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        sessionStorage.removeItem("rivelune_admin_token");
        navigate("/admin/login");
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to save courier tracking."
        );
      }

      setOrders((prev) =>
        prev.map((order) =>
          order.id === selectedOrder.id
            ? {
                ...order,
                courier_name: courierName.trim(),
                tracking_number: trackingNumber.trim(),
                tracking_url: trackingUrl.trim(),
              }
            : order
        )
      );

      setSelectedOrder((prev) => ({
        ...prev,
        courier_name: courierName.trim(),
        tracking_number: trackingNumber.trim(),
        tracking_url: trackingUrl.trim(),
      }));

      setTrackingMessage(
        data.message ||
          "Courier tracking details saved successfully!"
      );
    } catch (err) {
      setTrackingError(
        err.message || "Unable to save courier tracking details."
      );
    } finally {
      setSavingTracking(false);
    }
  };

  // ==========================================
  // FILTER ORDERS
  // ==========================================

  const filteredOrders = orders.filter((order) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
      String(order.order_number || "")
        .toLowerCase()
        .includes(searchValue) ||
      String(order.customer_name || "")
        .toLowerCase()
        .includes(searchValue) ||
      String(order.phone || "")
        .toLowerCase()
        .includes(searchValue);

    const matchesStatus =
      statusFilter === "All" ||
      order.order_status === statusFilter;

    const matchesPayment =
      paymentFilter === "All" ||
      order.payment_method === paymentFilter;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesPayment
    );
  });

  // ==========================================
  // STATS
  // ==========================================

  const totalRevenue = orders.reduce(
    (total, order) =>
      total + Number(order.total_amount || 0),
    0
  );

  const pendingOrders = orders.filter(
    (order) =>
      order.order_status === "Pending Confirmation"
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.order_status === "Delivered"
  ).length;

  const handleRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  // ==========================================
  // STATUS BADGE
  // ==========================================

  const StatusBadge = ({ status }) => (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1.5 text-[10px] font-semibold ${
        statusStyles[status] ||
        "border-slate-200 bg-slate-50 text-slate-600"
      }`}
    >
      {status || "Unknown"}
    </span>
  );

  // ==========================================
  // SIDEBAR CONTENT
  // ==========================================

  const SidebarContent = () => (
    <>
      {/* BRAND */}
      <div className="border-b border-slate-100 px-6 py-7">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
            <Store size={20} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-[0.12em] text-slate-900">
              RIVELUNE
            </h1>

            <p className="mt-1 text-[9px] font-medium tracking-[0.2em] text-slate-400">
              ADMIN WORKSPACE
            </p>
          </div>
        </div>
      </div>

      {/* NAVIGATION */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <p className="mb-3 px-3 text-[10px] font-semibold tracking-[0.15em] text-slate-400">
          MAIN MENU
        </p>

        {navigationItems.map((item) => {
          const Icon = item.icon;
          const active = item.label === "Orders";

          return (
            <button
              key={item.label}
              onClick={() => {
                navigate(item.path);
                setSidebarOpen(false);
              }}
              className={`mb-1 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                active
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Icon size={18} />

              <span>{item.label}</span>

              {active && (
                <ChevronRight
                  size={16}
                  className="ml-auto"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* BOTTOM SIDEBAR */}
      <div className="border-t border-slate-100 p-4">
        <button
          onClick={() => {
            navigate("/admin/settings");
            setSidebarOpen(false);
          }}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
        >
          <Settings size={18} />
          Settings
        </button>

        <button
          onClick={() => navigate("/")}
          className="mt-2 flex w-full items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
        >
          <Store size={18} />
          View Store
        </button>

        <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <p className="text-xs font-medium text-slate-700">
              Store Online
            </p>
          </div>

          <p className="mt-1 pl-4 text-[10px] text-slate-400">
            System is running normally
          </p>
        </div>
      </div>
    </>
  );

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-slate-800">

      {/* DESKTOP SIDEBAR */}
      <aside className="fixed left-0 top-0 z-30 hidden h-screen w-[255px] flex-col border-r border-slate-200 bg-white lg:flex">
        <SidebarContent />
      </aside>

      {/* MOBILE SIDEBAR OVERLAY */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
          />

          <aside className="relative flex h-full w-[280px] max-w-[85vw] flex-col bg-white shadow-2xl">
            <div className="absolute right-3 top-4 z-10">
              <button
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"
              >
                <X size={18} />
              </button>
            </div>

            <SidebarContent />
          </aside>
        </div>
      )}

      {/* MAIN CONTENT */}
      <main className="lg:ml-[255px]">

        {/* TOPBAR */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-4 backdrop-blur sm:px-7">

          <div className="flex items-center gap-3">
            {/* MOBILE MENU */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 lg:hidden"
            >
              <Menu size={18} />
            </button>

            <button
              onClick={() => navigate("/admin")}
              className="hidden rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50 sm:block"
            >
              <ArrowLeft size={17} />
            </button>

            <div>
              <p className="text-sm font-semibold text-slate-800">
                Order Management
              </p>

              <p className="text-xs text-slate-400">
                RIVELUNE / Orders
              </p>
            </div>
          </div>

          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 sm:px-4"
          >
            <RefreshCw
              size={15}
              className={refreshing ? "animate-spin" : ""}
            />

            <span className="hidden sm:inline">
              Refresh
            </span>
          </button>
        </header>

        <div className="p-4 sm:p-6 lg:p-8">

          {/* PAGE TITLE */}
          <div className="mb-7">
            <div className="mb-2 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-slate-900" />

              <p className="text-[10px] font-semibold tracking-[0.2em] text-slate-400">
                STORE OPERATIONS
              </p>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Orders
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage, monitor and track customer orders.
            </p>
          </div>

          {/* STATS */}
          <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Total Orders",
                value: orders.length,
                icon: ShoppingBag,
                iconBg: "bg-slate-100",
                iconColor: "text-slate-700",
              },
              {
                label: "Pending Orders",
                value: pendingOrders,
                icon: Clock,
                iconBg: "bg-amber-50",
                iconColor: "text-amber-600",
              },
              {
                label: "Delivered Orders",
                value: deliveredOrders,
                icon: CheckCircle2,
                iconBg: "bg-emerald-50",
                iconColor: "text-emerald-600",
              },
              {
                label: "Total Order Value",
                value: formatPrice(totalRevenue),
                icon: CreditCard,
                iconBg: "bg-slate-100",
                iconColor: "text-slate-700",
              },
            ].map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-medium text-slate-500">
                      {stat.label}
                    </p>

                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.iconBg} ${stat.iconColor}`}
                    >
                      <Icon size={18} />
                    </div>
                  </div>

                  <h3 className="mt-4 break-words text-xl font-bold text-slate-900 sm:text-2xl">
                    {stat.value}
                  </h3>
                </div>
              );
            })}
          </div>

          {/* ORDERS TABLE CARD */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            {/* TABLE HEADER */}
            <div className="border-b border-slate-100 p-4 sm:p-6">
              <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">

                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    All Orders
                  </h2>

                  <p className="mt-1 text-xs text-slate-400">
                    {filteredOrders.length} orders found
                  </p>
                </div>

                {/* SEARCH */}
                <div className="relative w-full xl:max-w-sm">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="text"
                    placeholder="Search order, customer, phone..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:bg-white focus:ring-2 focus:ring-slate-100"
                  />
                </div>
              </div>

              {/* FILTERS */}
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-600 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100 sm:w-auto"
                >
                  <option value="All">All Order Status</option>

                  {orderStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                <select
                  value={paymentFilter}
                  onChange={(e) => setPaymentFilter(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-600 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100 sm:w-auto"
                >
                  <option value="All">All Payment Methods</option>
                  <option value="cod">Cash on Delivery</option>
                  <option value="easypaisa">Easypaisa</option>
                  <option value="jazzcash">JazzCash</option>
                </select>

                {(search || statusFilter !== "All" || paymentFilter !== "All") && (
                  <button
                    onClick={() => {
                      setSearch("");
                      setStatusFilter("All");
                      setPaymentFilter("All");
                    }}
                    className="rounded-xl px-3 py-2.5 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            </div>

            {/* ERROR */}
            {error && (
              <div className="m-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 sm:m-5">
                <p>{error}</p>

                <button
                  onClick={handleRefresh}
                  className="mt-2 font-semibold underline"
                >
                  Retry
                </button>
              </div>
            )}

            {/* LOADING */}
            {loading ? (
              <div className="flex min-h-[300px] flex-col items-center justify-center">
                <LoaderCircle
                  className="animate-spin text-slate-700"
                  size={28}
                />

                <p className="mt-3 text-xs text-slate-400">
                  Loading orders...
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[950px] text-left">

                  {/* TABLE HEAD */}
                  <thead className="bg-slate-50">
                    <tr className="text-[10px] font-semibold tracking-wider text-slate-400">
                      <th className="px-6 py-4">ORDER</th>
                      <th className="px-6 py-4">CUSTOMER</th>
                      <th className="px-6 py-4">DATE</th>
                      <th className="px-6 py-4">PAYMENT</th>
                      <th className="px-6 py-4">TOTAL</th>
                      <th className="px-6 py-4">STATUS</th>
                      <th className="px-6 py-4 text-right">ACTION</th>
                    </tr>
                  </thead>

                  {/* TABLE BODY */}
                  <tbody className="divide-y divide-slate-100">
                    {filteredOrders.map((order) => (
                      <tr
                        key={order.id}
                        className="transition hover:bg-slate-50/80"
                      >
                        {/* ORDER */}
                        <td className="px-6 py-5">
                          <p className="text-xs font-semibold text-slate-800">
                            {order.order_number}
                          </p>

                          <p className="mt-1 text-[10px] text-slate-400">
                            ID: #{order.id}
                          </p>
                        </td>

                        {/* CUSTOMER */}
                        <td className="px-6 py-5">
                          <p className="text-xs font-semibold text-slate-700">
                            {order.customer_name}
                          </p>

                          <p className="mt-1 text-[11px] text-slate-400">
                            {order.phone}
                          </p>
                        </td>

                        {/* DATE */}
                        <td className="px-6 py-5 text-xs text-slate-500">
                          {formatDate(order.created_at)}
                        </td>

                        {/* PAYMENT */}
                        <td className="px-6 py-5">
                          <p className="text-xs font-medium capitalize text-slate-700">
                            {order.payment_method === "cod"
                              ? "Cash on Delivery"
                              : order.payment_method}
                          </p>

                          <div className="mt-2">
                            <StatusBadge
                              status={order.payment_status}
                            />
                          </div>
                        </td>

                        {/* TOTAL */}
                        <td className="px-6 py-5 text-xs font-semibold text-slate-800">
                          {formatPrice(order.total_amount)}
                        </td>

                        {/* STATUS */}
                        <td className="px-6 py-5">
                          <StatusBadge status={order.order_status} />
                        </td>

                        {/* ACTION */}
                        <td className="px-6 py-5 text-right">
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900"
                          >
                            <Eye size={14} />
                            View
                          </button>
                        </td>
                      </tr>
                    ))}

                    {/* EMPTY STATE */}
                    {filteredOrders.length === 0 && !error && (
                      <tr>
                        <td
                          colSpan="7"
                          className="px-6 py-20 text-center"
                        >
                          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
                            <ShoppingBag
                              size={25}
                              className="text-slate-400"
                            />
                          </div>

                          <p className="mt-4 text-sm font-semibold text-slate-700">
                            No orders found
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            Try changing your search or filters.
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* FOOTER INFO */}
          <div className="mt-4 flex flex-col justify-between gap-2 px-1 text-xs text-slate-400 sm:flex-row sm:items-center">
            <p>
              Showing {filteredOrders.length} of {orders.length} orders
            </p>

            <p>RIVELUNE Admin Panel</p>
          </div>
        </div>
      </main>

      {/* ==========================================
          ORDER DETAILS MODAL
      ========================================== */}

      {selectedOrder && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 p-3 backdrop-blur-sm sm:p-5"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedOrder(null);
            }
          }}
        >
          <div className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">

            {/* MODAL HEADER */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 p-4 backdrop-blur sm:p-6">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.2em] text-slate-400">
                  ORDER DETAILS
                </p>

                <h2 className="mt-2 text-lg font-bold text-slate-900 sm:text-xl">
                  {selectedOrder.order_number}
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Order ID #{selectedOrder.id}
                </p>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="rounded-xl border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <X size={18} />
              </button>
            </div>

            {/* MODAL BODY */}
            <div className="space-y-6 p-4 sm:p-6">

              {/* CUSTOMER INFORMATION */}
              <section>
                <h3 className="mb-3 text-sm font-semibold text-slate-900">
                  Customer Information
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    ["Name", selectedOrder.customer_name],
                    ["Phone", selectedOrder.phone],
                    ["Email", selectedOrder.email || "N/A"],
                    ["Address", selectedOrder.address],
                    ["City", selectedOrder.city],
                    ["Province", selectedOrder.province],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                    >
                      <p className="text-[10px] font-semibold tracking-wider text-slate-400">
                        {label.toUpperCase()}
                      </p>

                      <p className="mt-2 break-words text-sm text-slate-700">
                        {value || "N/A"}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* ORDERED ITEMS */}
              <section>
                <h3 className="mb-3 text-sm font-semibold text-slate-900">
                  Ordered Items
                </h3>

                <div className="space-y-3">
                  {(selectedOrder.items || []).map(
                    (item, index) => (
                      <div
                        key={index}
                        className="flex gap-4 rounded-xl border border-slate-200 p-3 sm:p-4"
                      >
                        <div className="h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                          <img
                            src={
                              item.product_image ||
                              "https://placehold.co/100"
                            }
                            alt={item.product_name}
                            className="h-full w-full object-cover"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-slate-800">
                            {item.product_name}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            Size: {item.size} · Color:{" "}
                            {item.color || "N/A"}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            Quantity: {item.quantity}
                          </p>

                          <p className="mt-2 text-sm font-semibold text-slate-900">
                            {formatPrice(item.total_price)}
                          </p>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </section>

              {/* PAYMENT SUMMARY */}
              <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
                <h3 className="mb-4 text-sm font-semibold text-slate-900">
                  Payment & Summary
                </h3>

                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-slate-500">
                      Payment Method
                    </span>

                    <span className="text-right font-medium capitalize text-slate-700">
                      {selectedOrder.payment_method === "cod"
                        ? "Cash on Delivery"
                        : selectedOrder.payment_method}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <span className="text-slate-500">
                      Payment Status
                    </span>

                    <StatusBadge
                      status={selectedOrder.payment_status}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <span className="text-slate-500">
                      Subtotal
                    </span>

                    <span className="font-medium text-slate-700">
                      {formatPrice(selectedOrder.subtotal)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <span className="text-slate-500">
                      Discount
                    </span>

                    <span className="font-medium text-emerald-600">
                      - {formatPrice(selectedOrder.discount_amount)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <span className="text-slate-500">
                      Shipping
                    </span>

                    <span className="font-medium text-slate-700">
                      {formatPrice(selectedOrder.shipping_fee)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-3">
                    <span className="font-semibold text-slate-900">
                      Total
                    </span>

                    <span className="text-base font-bold text-slate-900">
                      {formatPrice(selectedOrder.total_amount)}
                    </span>
                  </div>
                </div>
              </section>

              {/* CUSTOMER NOTES */}
              {selectedOrder.order_notes && (
                <section className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <p className="text-xs font-semibold text-amber-800">
                    Customer Notes
                  </p>

                  <p className="mt-2 text-sm text-amber-900">
                    {selectedOrder.order_notes}
                  </p>
                </section>
              )}

              {/* ======================================
                  ORDER STATUS UPDATE
              ====================================== */}

              <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Update Order Status
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    Change the current order status from here.
                  </p>
                </div>

                <div className="mb-4 rounded-xl bg-slate-50 p-4">
                  <p className="mb-2 text-xs font-medium text-slate-500">
                    Current Status
                  </p>

                  <StatusBadge
                    status={selectedOrder.order_status}
                  />
                </div>

                <label className="mb-2 block text-xs font-medium text-slate-600">
                  New Status
                </label>

                <select
                  value={newStatus}
                  onChange={(e) => {
                    setNewStatus(e.target.value);
                    setStatusMessage("");
                    setStatusError("");
                  }}
                  disabled={updatingStatus}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-slate-400 focus:bg-white focus:ring-2 focus:ring-slate-100 disabled:opacity-60"
                >
                  {orderStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                {/* SUCCESS */}
                {statusMessage && (
                  <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">
                    {statusMessage}
                  </div>
                )}

                {/* ERROR */}
                {statusError && (
                  <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-600">
                    {statusError}
                  </div>
                )}

                <button
                  onClick={handleStatusUpdate}
                  disabled={
                    updatingStatus ||
                    !newStatus ||
                    newStatus === selectedOrder.order_status
                  }
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {updatingStatus ? (
                    <>
                      <LoaderCircle
                        size={16}
                        className="animate-spin"
                      />
                      Updating Status...
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      Update Status
                    </>
                  )}
                </button>
              </section>

              {/* ======================================
                  COURIER TRACKING
              ====================================== */}

              <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                    <Truck size={20} />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Courier Tracking Details
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      Add shipment and tracking information.
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {/* COURIER NAME */}
                  <div>
                    <label className="mb-2 block text-xs font-medium text-slate-600">
                      Courier Name *
                    </label>

                    <input
                      type="text"
                      placeholder="e.g. TCS, Leopards, Trax"
                      value={courierName}
                      onChange={(e) => {
                        setCourierName(e.target.value);
                        setTrackingError("");
                        setTrackingMessage("");
                      }}
                      disabled={savingTracking}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-slate-400 focus:bg-white focus:ring-2 focus:ring-slate-100 disabled:opacity-60"
                    />
                  </div>

                  {/* TRACKING NUMBER */}
                  <div>
                    <label className="mb-2 block text-xs font-medium text-slate-600">
                      Tracking Number *
                    </label>

                    <input
                      type="text"
                      placeholder="Enter shipment tracking number"
                      value={trackingNumber}
                      onChange={(e) => {
                        setTrackingNumber(e.target.value);
                        setTrackingError("");
                        setTrackingMessage("");
                      }}
                      disabled={savingTracking}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-slate-400 focus:bg-white focus:ring-2 focus:ring-slate-100 disabled:opacity-60"
                    />
                  </div>

                  {/* TRACKING URL */}
                  <div>
                    <label className="mb-2 block text-xs font-medium text-slate-600">
                      Tracking URL
                    </label>

                    <input
                      type="url"
                      placeholder="https://courier.com/track"
                      value={trackingUrl}
                      onChange={(e) => {
                        setTrackingUrl(e.target.value);
                        setTrackingError("");
                        setTrackingMessage("");
                      }}
                      disabled={savingTracking}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-slate-400 focus:bg-white focus:ring-2 focus:ring-slate-100 disabled:opacity-60"
                    />

                    <p className="mt-1.5 text-[10px] text-slate-400">
                      Optional · Customer can use this link to track their parcel.
                    </p>
                  </div>
                </div>

                {/* TRACKING SUCCESS */}
                {trackingMessage && (
                  <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">
                    {trackingMessage}
                  </div>
                )}

                {/* TRACKING ERROR */}
                {trackingError && (
                  <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-600">
                    {trackingError}
                  </div>
                )}

                {/* SAVE TRACKING */}
                <button
                  onClick={handleCourierTrackingUpdate}
                  disabled={
                    savingTracking ||
                    !courierName.trim() ||
                    !trackingNumber.trim()
                  }
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingTracking ? (
                    <>
                      <LoaderCircle
                        size={16}
                        className="animate-spin"
                      />
                      Saving Tracking...
                    </>
                  ) : (
                    <>
                      <Truck size={16} />
                      Save Courier Tracking
                    </>
                  )}
                </button>
              </section>

              {/* CURRENT STATUS */}
              <section>
                <h3 className="mb-3 text-sm font-semibold text-slate-900">
                  Current Order Status
                </h3>

                <StatusBadge
                  status={selectedOrder.order_status}
                />
              </section>
            </div>

            {/* MODAL FOOTER */}
            <div className="sticky bottom-0 border-t border-slate-100 bg-slate-50 p-4 text-right sm:p-5">
              <button
                onClick={() => setSelectedOrder(null)}
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-700"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminOrders;