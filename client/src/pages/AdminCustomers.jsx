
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
  Truck,
  X,
  UserRound,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  ShoppingCart,
  Wallet,
  LoaderCircle,
  Repeat,
  Menu,
  TrendingUp,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const formatPrice = (price) =>
  `PKR ${Number(price || 0).toLocaleString("en-PK")}`;

const formatDate = (date) => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  return parsedDate.toLocaleDateString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const statusStyles = {
  "Pending Confirmation": "bg-amber-50 text-amber-700 border-amber-200",
  Confirmed: "bg-slate-100 text-slate-700 border-slate-200",
  Processing: "bg-violet-50 text-violet-700 border-violet-200",
  Dispatched: "bg-indigo-50 text-indigo-700 border-indigo-200",
  "Out for Delivery": "bg-orange-50 text-orange-700 border-orange-200",
  Delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Cancelled: "bg-red-50 text-red-700 border-red-200",
  Returned: "bg-rose-50 text-rose-700 border-rose-200",
};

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

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1.5 text-[10px] font-semibold ${
        statusStyles[status] ||
        "bg-slate-50 text-slate-600 border-slate-200"
      }`}
    >
      {status || "Unknown"}
    </span>
  );
}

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
          const active = item.label === "Customers";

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

function AdminCustomers() {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [customerFilter, setCustomerFilter] = useState("All");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [error, setError] = useState("");
  const [detailsError, setDetailsError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const getToken = () =>
    sessionStorage.getItem("rivelune_admin_token");

  // FETCH CUSTOMERS
  const fetchCustomers = async () => {
    try {
      setError("");

      const token = getToken();

      if (!token) {
        navigate("/admin/login");
        return [];
      }

      const response = await fetch(`${API_URL}/admin/customers`, {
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
        throw new Error(data.message || "Failed to load customers.");
      }

      const fetchedCustomers = Array.isArray(data.customers)
        ? data.customers
        : [];

      setCustomers(fetchedCustomers);

      return fetchedCustomers;
    } catch (err) {
      setError(err.message || "Unable to fetch customers.");
      return [];
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // FETCH CUSTOMER DETAILS
  const handleViewCustomer = async (customer) => {
    try {
      setSelectedCustomer(null);
      setDetailsError("");
      setDetailsLoading(true);

      const token = getToken();

      const response = await fetch(
        `${API_URL}/admin/customers/${customer.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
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
          data.message || "Failed to load customer details."
        );
      }

      setSelectedCustomer(data.customer);
    } catch (err) {
      setDetailsError(
        err.message || "Unable to load customer details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  // FILTER CUSTOMERS
  const filteredCustomers = customers.filter((customer) => {
    const searchValue = search.toLowerCase().trim();

    const matchesSearch =
      String(customer.customer_name || "")
        .toLowerCase()
        .includes(searchValue) ||
      String(customer.email || "")
        .toLowerCase()
        .includes(searchValue) ||
      String(customer.phone || "")
        .toLowerCase()
        .includes(searchValue) ||
      String(customer.city || "")
        .toLowerCase()
        .includes(searchValue);

    const orderCount = Number(customer.total_orders || 0);

    const matchesFilter =
      customerFilter === "All" ||
      (customerFilter === "Repeat" && orderCount > 1) ||
      (customerFilter === "Single" && orderCount === 1);

    return matchesSearch && matchesFilter;
  });

  // CUSTOMER STATISTICS
  const totalCustomers = customers.length;

  const totalOrders = customers.reduce(
    (total, customer) =>
      total + Number(customer.total_orders || 0),
    0
  );

  const totalSpent = customers.reduce(
    (total, customer) =>
      total + Number(customer.total_spent || 0),
    0
  );

  const repeatCustomers = customers.filter(
    (customer) => Number(customer.total_orders || 0) > 1
  ).length;

  const averageSpent =
    totalCustomers > 0 ? totalSpent / totalCustomers : 0;

  const handleRefresh = () => {
    setRefreshing(true);
    fetchCustomers();
  };

  return (
    <div className="min-h-screen bg-[#f8f9fc] text-slate-800">
      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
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
      <main className="lg:ml-[255px]">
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
                  Customers
                </span>
              </div>

              <h2 className="mt-1 text-[17px] font-semibold text-slate-800">
                Customer Management
              </h2>
            </div>
          </div>

          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 sm:px-4"
          >
            <RefreshCw
              size={15}
              className={refreshing ? "animate-spin" : ""}
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </header>

        <div className="mx-auto max-w-[1500px] p-4 sm:p-7">
          {/* PAGE TITLE */}
          <div className="mb-7">
            <p className="text-xs font-medium text-slate-400">
              Store relationships
            </p>

            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-800">
              Customers
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              View customer profiles, purchasing activity and order history.
            </p>
          </div>

          {/* ERROR */}
          {error && (
            <div className="mb-5 flex flex-wrap items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
              <button
                onClick={handleRefresh}
                className="ml-auto font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          {/* STATISTICS */}
          <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Total Customers",
                value: totalCustomers,
                icon: Users,
              },
              {
                label: "Total Orders",
                value: totalOrders,
                icon: ShoppingCart,
              },
              {
                label: "Repeat Customers",
                value: repeatCustomers,
                icon: Repeat,
              },
              {
                label: "Total Customer Spend",
                value: formatPrice(totalSpent),
                icon: Wallet,
              },
            ].map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-slate-500">
                      {stat.label}
                    </p>

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                      <Icon size={18} />
                    </div>
                  </div>

                  <h3 className="mt-4 break-words text-2xl font-bold text-slate-900">
                    {stat.value}
                  </h3>
                </div>
              );
            })}
          </div>

          {/* CUSTOMER INSIGHTS */}
          <div className="mb-7 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Average Customer Spend
                </p>

                <h3 className="mt-2 text-2xl font-bold text-slate-900">
                  {formatPrice(averageSpent)}
                </h3>

                <p className="mt-1 text-[11px] text-slate-400">
                  Average spending per customer
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                <TrendingUp size={21} />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Repeat Customer Rate
                </p>

                <h3 className="mt-2 text-2xl font-bold text-slate-900">
                  {totalCustomers > 0
                    ? `${((repeatCustomers / totalCustomers) * 100).toFixed(1)}%`
                    : "0%"}
                </h3>

                <p className="mt-1 text-[11px] text-slate-400">
                  Customers with more than one order
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                <Repeat size={21} />
              </div>
            </div>
          </div>

          {/* CUSTOMER TABLE */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-4 sm:p-5">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <div>
                  <h2 className="font-semibold text-slate-800">
                    All Customers
                  </h2>

                  <p className="mt-1 text-xs text-slate-400">
                    {filteredCustomers.length} customers found
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative sm:w-[260px]">
                    <Search
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="text"
                      placeholder="Search name, email, phone..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs outline-none transition focus:border-slate-400 focus:bg-white"
                    />
                  </div>

                  <select
                    value={customerFilter}
                    onChange={(e) => setCustomerFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-600 outline-none focus:border-slate-400"
                  >
                    <option value="All">All Customers</option>
                    <option value="Repeat">Repeat Customers</option>
                    <option value="Single">Single Order Customers</option>
                  </select>
                </div>
              </div>
            </div>

            {/* LOADING */}
            {loading ? (
              <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 text-slate-400">
                <LoaderCircle
                  className="animate-spin text-slate-700"
                  size={28}
                />
                <p className="text-sm">Loading customers...</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left">
                  <thead className="bg-slate-50">
                    <tr className="text-[10px] font-semibold tracking-wider text-slate-400">
                      <th className="px-6 py-4">CUSTOMER</th>
                      <th className="px-6 py-4">CONTACT</th>
                      <th className="px-6 py-4">LOCATION</th>
                      <th className="px-6 py-4">ORDERS</th>
                      <th className="px-6 py-4">TOTAL SPENT</th>
                      <th className="px-6 py-4">LAST ORDER</th>
                      <th className="px-6 py-4 text-right">ACTION</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredCustomers.map((customer) => (
                      <tr
                        key={customer.id}
                        className="transition-colors hover:bg-slate-50/70"
                      >
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-700">
                              <UserRound size={19} />
                            </div>

                            <div>
                              <p className="text-xs font-semibold text-slate-900">
                                {customer.customer_name || "Unknown"}
                              </p>

                              <p className="mt-1 text-[10px] text-slate-400">
                                Customer ID: #{customer.id}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-5">
                          <p className="text-xs text-slate-700">
                            {customer.email || "No email"}
                          </p>

                          <p className="mt-1 text-[11px] text-slate-400">
                            {customer.phone || "No phone"}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <p className="text-xs text-slate-700">
                            {customer.city || "N/A"}
                          </p>

                          <p className="mt-1 text-[11px] text-slate-400">
                            {customer.province || ""}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <span className="inline-flex rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                            {customer.total_orders || 0}
                          </span>

                          {Number(customer.total_orders || 0) > 1 && (
                            <p className="mt-1 text-[10px] text-emerald-600">
                              Repeat customer
                            </p>
                          )}
                        </td>

                        <td className="px-6 py-5 text-xs font-semibold text-slate-900">
                          {formatPrice(customer.total_spent)}
                        </td>

                        <td className="px-6 py-5 text-xs text-slate-500">
                          {formatDate(customer.last_order_date)}
                        </td>

                        <td className="px-6 py-5 text-right">
                          <button
                            onClick={() => handleViewCustomer(customer)}
                            disabled={detailsLoading}
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-900 hover:text-white disabled:opacity-50"
                          >
                            <Eye size={14} />
                            View
                          </button>
                        </td>
                      </tr>
                    ))}

                    {filteredCustomers.length === 0 && (
                      <tr>
                        <td colSpan="7" className="px-6 py-20 text-center">
                          <Users
                            size={35}
                            className="mx-auto text-slate-300"
                          />

                          <p className="mt-4 text-sm font-semibold text-slate-600">
                            No customers found
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            Try changing your search or filter.
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
            <p className="text-[11px] text-slate-400">
              RIVELUNE Admin Workspace
            </p>

            <p className="text-[11px] text-slate-400">
              Customer Management
            </p>
          </div>
        </div>
      </main>

      {/* CUSTOMER DETAILS MODAL */}
      {selectedCustomer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedCustomer(null);
            }
          }}
        >
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white p-5 sm:p-6">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.2em] text-slate-400">
                  CUSTOMER PROFILE
                </p>

                <h2 className="mt-2 text-xl font-bold text-slate-900">
                  {selectedCustomer.customer_name || "Customer"}
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Customer ID: #{selectedCustomer.id}
                </p>
              </div>

              <button
                onClick={() => setSelectedCustomer(null)}
                className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-7 p-5 sm:p-6">
              {/* CUSTOMER INFORMATION */}
              <div>
                <h3 className="mb-3 text-sm font-bold text-slate-900">
                  Customer Information
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    {
                      label: "Full Name",
                      value: selectedCustomer.customer_name,
                      icon: UserRound,
                    },
                    {
                      label: "Email Address",
                      value: selectedCustomer.email,
                      icon: Mail,
                    },
                    {
                      label: "Phone Number",
                      value: selectedCustomer.phone,
                      icon: Phone,
                    },
                    {
                      label: "City",
                      value: selectedCustomer.city,
                      icon: MapPin,
                    },
                    {
                      label: "Province",
                      value: selectedCustomer.province,
                      icon: MapPin,
                    },
                    {
                      label: "Postal Code",
                      value: selectedCustomer.postal_code,
                      icon: MapPin,
                    },
                  ].map((item) => {
                    const Icon = item.icon;

                    return (
                      <div
                        key={item.label}
                        className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4"
                      >
                        <div className="rounded-lg bg-white p-2 text-slate-700 shadow-sm">
                          <Icon size={16} />
                        </div>

                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold tracking-wider text-slate-400">
                            {item.label.toUpperCase()}
                          </p>

                          <p className="mt-1 break-words text-sm text-slate-700">
                            {item.value || "N/A"}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <p className="text-[10px] font-semibold tracking-wider text-slate-400">
                    DELIVERY ADDRESS
                  </p>

                  <p className="mt-2 text-sm text-slate-700">
                    {selectedCustomer.address || "N/A"}
                  </p>
                </div>
              </div>

              {/* PURCHASE SUMMARY */}
              <div>
                <h3 className="mb-3 text-sm font-bold text-slate-900">
                  Purchase Summary
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <SummaryCard
                    title="Total Orders"
                    value={selectedCustomer.total_orders || 0}
                    icon={ShoppingBag}
                  />

                  <SummaryCard
                    title="Total Spent"
                    value={formatPrice(selectedCustomer.total_spent)}
                    icon={Wallet}
                  />

                  <SummaryCard
                    title="Last Order"
                    value={formatDate(selectedCustomer.last_order_date)}
                    icon={CalendarDays}
                  />
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-[10px] font-semibold tracking-wider text-slate-400">
                      FIRST ORDER
                    </p>

                    <p className="mt-2 text-sm font-semibold text-slate-700">
                      {formatDate(selectedCustomer.first_order_date)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-[10px] font-semibold tracking-wider text-slate-400">
                      CUSTOMER TYPE
                    </p>

                    <p className="mt-2 text-sm font-semibold text-slate-700">
                      {Number(selectedCustomer.total_orders || 0) > 1
                        ? "Repeat Customer"
                        : "Single Order Customer"}
                    </p>
                  </div>
                </div>
              </div>

              {/* ORDER HISTORY */}
              <div>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Order History
                    </h3>

                    <p className="mt-1 text-xs text-slate-400">
                      {selectedCustomer.orders?.length || 0} orders found
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {(selectedCustomer.orders || []).map((order) => (
                    <div
                      key={order.id}
                      className="overflow-hidden rounded-xl border border-slate-200"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-4">
                        <div>
                          <p className="text-xs font-bold text-slate-900">
                            {order.order_number || `Order #${order.id}`}
                          </p>

                          <p className="mt-1 text-[10px] text-slate-400">
                            {formatDate(order.created_at)}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge status={order.order_status} />

                          <span className="text-sm font-bold text-slate-800">
                            {formatPrice(order.total_amount)}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-3 p-4">
                        {(order.items || []).map((item, index) => (
                          <div
                            key={item.id || `${order.id}-${index}`}
                            className="flex items-center gap-3"
                          >
                            <div className="h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                              <img
                                src={
                                  item.product_image ||
                                  "https://placehold.co/100"
                                }
                                alt={item.product_name || "Product"}
                                className="h-full w-full object-cover"
                                onError={(e) => {
                                  e.currentTarget.src =
                                    "https://placehold.co/100";
                                }}
                              />
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-slate-800">
                                {item.product_name || "Product"}
                              </p>

                              <p className="mt-1 text-[11px] text-slate-500">
                                Size: {item.size || "N/A"} · Color:{" "}
                                {item.color || "N/A"}
                              </p>

                              <p className="mt-1 text-[11px] text-slate-500">
                                Quantity: {item.quantity || 0}
                              </p>
                            </div>

                            <p className="shrink-0 text-xs font-bold text-slate-700">
                              {formatPrice(item.total_price)}
                            </p>
                          </div>
                        ))}

                        {(!order.items || order.items.length === 0) && (
                          <p className="py-4 text-center text-xs text-slate-400">
                            No product items available.
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 px-4 py-3">
                        <div>
                          <p className="text-[10px] font-semibold text-slate-400">
                            PAYMENT METHOD
                          </p>

                          <p className="mt-1 text-xs font-medium capitalize text-slate-700">
                            {order.payment_method === "cod"
                              ? "Cash on Delivery"
                              : order.payment_method || "N/A"}
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] font-semibold text-slate-400">
                            PAYMENT STATUS
                          </p>

                          <p className="mt-1 text-xs font-medium capitalize text-slate-700">
                            {order.payment_status || "N/A"}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}

                  {(!selectedCustomer.orders ||
                    selectedCustomer.orders.length === 0) && (
                    <div className="rounded-xl bg-slate-50 py-12 text-center">
                      <ShoppingBag
                        size={30}
                        className="mx-auto text-slate-300"
                      />

                      <p className="mt-3 text-sm font-medium text-slate-500">
                        No order history available.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 bg-slate-50 p-5 text-right">
              <button
                onClick={() => setSelectedCustomer(null)}
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-700"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOMER DETAILS LOADING / ERROR */}
      {(detailsLoading || detailsError) && !selectedCustomer && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/30 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-2xl">
            {detailsLoading ? (
              <>
                <LoaderCircle
                  size={30}
                  className="mx-auto animate-spin text-slate-700"
                />

                <p className="mt-4 text-sm font-semibold text-slate-700">
                  Loading customer details...
                </p>
              </>
            ) : (
              <>
                <X size={30} className="mx-auto text-rose-500" />

                <p className="mt-4 text-sm font-semibold text-slate-700">
                  Unable to load customer
                </p>

                <p className="mt-2 text-xs text-rose-500">
                  {detailsError}
                </p>

                <button
                  onClick={() => setDetailsError("")}
                  className="mt-5 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-700"
                >
                  Close
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ title, value, icon: Icon }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">{title}</p>
        <Icon size={17} className="text-slate-600" />
      </div>

      <h3 className="mt-3 break-words text-xl font-bold text-slate-900">
        {value}
      </h3>
    </div>
  );
}

export default AdminCustomers;
