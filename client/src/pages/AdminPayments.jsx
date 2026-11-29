
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingBag,
  CreditCard,
  Package,
  Users,
  Ticket,
  Truck,
  Boxes,
  Store,
  ChevronRight,
  ShieldCheck,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Image as ImageIcon,
  X,
  Download,
  TrendingUp,
  TrendingDown,
  Wallet,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Search,
  CalendarDays,
  Filter,
  LogOut,
  CircleDollarSign,
  LoaderCircle,
  BarChart3,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const formatPKR = (amount) =>
  `PKR ${Number(amount || 0).toLocaleString("en-PK", {
    maximumFractionDigits: 0,
  })}`;

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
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

function RevenueTrendChart({ data = [] }) {
  const chartData = useMemo(() => data, [data]);

  if (!chartData.length) {
    return (
      <div className="flex h-48 flex-col items-center justify-center text-slate-400">
        <BarChart3 size={30} />
        <p className="mt-3 text-sm">No order activity found for the last 7 days.</p>
      </div>
    );
  }

  const maxValue = Math.max(
    ...chartData.map((item) => Number(item.total_amount || 0)),
    1
  );

  return (
    <div>
      <div className="mb-5 flex items-center gap-2 text-xs text-slate-500">
        <span className="h-2.5 w-2.5 rounded-full bg-slate-900" />
        Daily Order Value
      </div>

      <div className="flex h-56 items-end gap-2 sm:gap-4">
        {chartData.map((item, index) => {
          const amount = Number(item.total_amount || 0);
          const height = Math.max((amount / maxValue) * 100, amount > 0 ? 5 : 0);

          return (
            <div
              key={item.date || index}
              className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
            >
              <span className="text-[9px] font-medium text-slate-500 sm:text-xs">
                {amount.toLocaleString("en-PK", {
                  notation: "compact",
                  maximumFractionDigits: 1,
                })}
              </span>

              <div className="flex h-full w-full items-end justify-center">
                <div
                  title={formatPKR(amount)}
                  style={{ height: `${height}%` }}
                  className="w-full max-w-12 rounded-t-lg bg-slate-900 transition-all hover:bg-slate-600"
                />
              </div>

              <span className="truncate text-[9px] text-slate-400 sm:text-xs">
                {item.date
                  ? new Date(item.date).toLocaleDateString("en", {
                      day: "numeric",
                      month: "short",
                    })
                  : ""}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2">
        <div>
          <p className="text-xs text-slate-400">Total orders (7 days)</p>
          <strong className="mt-1 block text-xl text-slate-900">
            {chartData.reduce(
              (total, item) => total + Number(item.total_orders || 0),
              0
            )}
          </strong>
        </div>

        <div>
          <p className="text-xs text-slate-400">Order value (7 days)</p>
          <strong className="mt-1 block text-xl text-slate-900">
            {formatPKR(
              chartData.reduce(
                (total, item) => total + Number(item.total_amount || 0),
                0
              )
            )}
          </strong>
        </div>
      </div>
    </div>
  );
}

function AdminPayments() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("pending");

  const [payments, setPayments] = useState({
    pending: [],
    verified: [],
    rejected: [],
  });

  const [analytics, setAnalytics] = useState(null);
  const [monthlyAnalytics, setMonthlyAnalytics] = useState(null);

  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [monthlyLoading, setMonthlyLoading] = useState(true);
  const [loading, setLoading] = useState(true);

  const [analyticsError, setAnalyticsError] = useState("");
  const [monthlyError, setMonthlyError] = useState("");
  const [error, setError] = useState("");

  const [refreshCount, setRefreshCount] = useState(0);

  const [actionLoading, setActionLoading] = useState(null);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  const [rejectPayment, setRejectPayment] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const [proofUrl, setProofUrl] = useState(null);
  const [proofLoading, setProofLoading] = useState(false);
  const [proofError, setProofError] = useState("");
  const [proofOrderNumber, setProofOrderNumber] = useState("");

  const [paymentSearch, setPaymentSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [paymentSort, setPaymentSort] = useState("newest");

  const token = () => sessionStorage.getItem("rivelune_admin_token");

  const logout = () => {
    sessionStorage.removeItem("rivelune_admin_token");
    sessionStorage.removeItem("rivelune_admin");
    navigate("/admin/login", { replace: true });
  };

  useEffect(() => {
    return () => {
      if (proofUrl) URL.revokeObjectURL(proofUrl);
    };
  }, [proofUrl]);

  const handleUnauthorized = () => {
    sessionStorage.removeItem("rivelune_admin_token");
    sessionStorage.removeItem("rivelune_admin");
    navigate("/admin/login", { replace: true });
  };

  // Fetch payment analytics
  useEffect(() => {
    const fetchAnalytics = async () => {
      const authToken = token();

      if (!authToken) {
        handleUnauthorized();
        return;
      }

      setAnalyticsLoading(true);
      setAnalyticsError("");

      try {
        const response = await fetch(
          `${API_URL}/admin/payments/analytics`,
          {
            headers: { Authorization: `Bearer ${authToken}` },
          }
        );

        const data = await response.json();

        if (response.status === 401) {
          handleUnauthorized();
          return;
        }

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load analytics.");
        }

        setAnalytics(data.analytics);
      } catch (err) {
        setAnalyticsError(err.message || "Unable to load analytics.");
      } finally {
        setAnalyticsLoading(false);
      }
    };

    fetchAnalytics();
  }, [refreshCount]);

  // Fetch monthly analytics
  useEffect(() => {
    const fetchMonthlyAnalytics = async () => {
      const authToken = token();

      if (!authToken) {
        handleUnauthorized();
        return;
      }

      setMonthlyLoading(true);
      setMonthlyError("");

      try {
        const response = await fetch(
          `${API_URL}/admin/payments/monthly-analytics`,
          {
            headers: { Authorization: `Bearer ${authToken}` },
          }
        );

        const data = await response.json();

        if (response.status === 401) {
          handleUnauthorized();
          return;
        }

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load monthly analytics.");
        }

        setMonthlyAnalytics(data.analytics);
      } catch (err) {
        setMonthlyError(err.message || "Unable to load monthly analytics.");
      } finally {
        setMonthlyLoading(false);
      }
    };

    fetchMonthlyAnalytics();
  }, [refreshCount]);

  // Fetch payment records
  useEffect(() => {
    const fetchPayments = async () => {
      const authToken = token();

      if (!authToken) {
        handleUnauthorized();
        return;
      }

      setLoading(true);
      setError("");

      try {
        const statuses = [
          { key: "pending", status: "Payment Verification Pending" },
          { key: "verified", status: "Payment Verified" },
          { key: "rejected", status: "Payment Rejected" },
        ];

        const results = await Promise.all(
          statuses.map(async ({ key, status }) => {
            const response = await fetch(
              `${API_URL}/admin/payments?status=${encodeURIComponent(status)}`,
              {
                headers: {
                  Authorization: `Bearer ${authToken}`,
                },
              }
            );

            const data = await response.json();

            if (response.status === 401) {
              handleUnauthorized();
              throw new Error("Session expired. Please login again.");
            }

            if (!response.ok || !data.success) {
              throw new Error(data.message || "Failed to load payments.");
            }

            return [key, data.payments || []];
          })
        );

        setPayments(Object.fromEntries(results));
      } catch (err) {
        setError(err.message || "Unable to fetch payment records.");
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, [refreshCount]);

  const refreshAll = () => {
    setRefreshCount((prev) => prev + 1);
  };

  // Payment proof viewer
  const handleViewProof = async (payment) => {
    const authToken = token();

    if (!authToken) {
      handleUnauthorized();
      return;
    }

    setProofLoading(true);
    setProofError("");
    setProofOrderNumber(payment.order_number);

    if (proofUrl) {
      URL.revokeObjectURL(proofUrl);
      setProofUrl(null);
    }

    try {
      const response = await fetch(
        `${API_URL}/admin/payments/${payment.id}/proof`,
        {
          headers: { Authorization: `Bearer ${authToken}` },
        }
      );

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to load payment proof image.");
      }

      const blob = await response.blob();

      if (!blob.type.startsWith("image/")) {
        throw new Error("The uploaded proof is not a valid image.");
      }

      setProofUrl(URL.createObjectURL(blob));
    } catch (err) {
      setProofError(err.message || "Failed to load payment proof.");
    } finally {
      setProofLoading(false);
    }
  };

  const closeProofViewer = () => {
    setProofUrl(null);
    setProofError("");
    setProofOrderNumber("");
  };

  // Verify payment
  const handleVerifyPayment = async (payment) => {
    if (!window.confirm(`Verify payment for Order #${payment.order_number}?`)) {
      return;
    }

    const authToken = token();

    if (!authToken) {
      handleUnauthorized();
      return;
    }

    setActionLoading(payment.id);
    setActionError("");
    setActionSuccess("");

    try {
      const response = await fetch(`${API_URL}/admin/payments/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ order_id: payment.id }),
      });

      const data = await response.json();

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Payment verification failed.");
      }

      setActionSuccess("Payment verified successfully!");

      setPayments((prev) => ({
        ...prev,
        pending: prev.pending.filter((item) => item.id !== payment.id),
        verified: [
          {
            ...payment,
            payment_status: "Payment Verified",
            order_status: "Payment Verified",
            payment_review_notes: null,
          },
          ...prev.verified,
        ],
      }));

      setRefreshCount((prev) => prev + 1);
    } catch (err) {
      setActionError(err.message || "Unable to verify payment.");
    } finally {
      setActionLoading(null);
    }
  };

  // Reject payment modal
  const handleRejectPayment = (payment) => {
    setRejectPayment(payment);
    setRejectionReason("");
    setActionError("");
    setActionSuccess("");
  };

  const closeRejectModal = () => {
    if (actionLoading === rejectPayment?.id) return;

    setRejectPayment(null);
    setRejectionReason("");
    setActionError("");
  };

  const submitRejectPayment = async () => {
    if (!rejectPayment) return;

    const trimmedReason = rejectionReason.trim();

    if (!trimmedReason) {
      setActionError("Rejection reason is required.");
      return;
    }

    const authToken = token();

    if (!authToken) {
      handleUnauthorized();
      return;
    }

    setActionLoading(rejectPayment.id);
    setActionError("");
    setActionSuccess("");

    try {
      const response = await fetch(`${API_URL}/admin/payments/reject`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          order_id: rejectPayment.id,
          rejection_reason: trimmedReason,
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Payment rejection failed.");
      }

      setActionSuccess("Payment rejected successfully!");

      setPayments((prev) => ({
        ...prev,
        pending: prev.pending.filter(
          (item) => item.id !== rejectPayment.id
        ),
        rejected: [
          {
            ...rejectPayment,
            payment_status: "Payment Rejected",
            order_status: "Payment Rejected",
            payment_review_notes: trimmedReason,
          },
          ...prev.rejected,
        ],
      }));

      setRejectPayment(null);
      setRejectionReason("");
      setRefreshCount((prev) => prev + 1);
    } catch (err) {
      setActionError(err.message || "Unable to reject payment.");
    } finally {
      setActionLoading(null);
    }
  };

  const pendingCount = payments.pending.length;
  const verifiedCount = payments.verified.length;
  const rejectedCount = payments.rejected.length;

  const currentPayments = payments[activeTab] || [];

  const filteredPayments = currentPayments.filter((payment) => {
    const search = paymentSearch.trim().toLowerCase();

    const matchesSearch =
      !search ||
      String(payment.order_number || "").toLowerCase().includes(search) ||
      String(payment.customer_name || "").toLowerCase().includes(search) ||
      String(payment.phone || "").toLowerCase().includes(search) ||
      String(payment.transaction_id || "").toLowerCase().includes(search) ||
      String(payment.payment_method || "").toLowerCase().includes(search);

    const paymentDate = payment.created_at
      ? new Date(payment.created_at)
      : null;

    const matchesStartDate =
      !startDate ||
      (paymentDate && paymentDate >= new Date(`${startDate}T00:00:00`));

    const matchesEndDate =
      !endDate ||
      (paymentDate &&
        paymentDate <= new Date(`${endDate}T23:59:59.999`));

    return matchesSearch && matchesStartDate && matchesEndDate;
  });

  const sortedPayments = [...filteredPayments].sort((a, b) => {
    switch (paymentSort) {
      case "oldest":
        return Number(a.id) - Number(b.id);
      case "highest":
        return Number(b.total_amount || 0) - Number(a.total_amount || 0);
      case "lowest":
        return Number(a.total_amount || 0) - Number(b.total_amount || 0);
      default:
        return Number(b.id) - Number(a.id);
    }
  });

  // Export CSV
  const handleExportPayments = () => {
    if (!sortedPayments.length) return;

    const headers = [
      "Order Number",
      "Customer Name",
      "Phone",
      "Amount",
      "Payment Method",
      "Transaction ID",
      "Payment Status",
      "Order Status",
      "Date",
    ];

    const escapeCSV = (value) => {
      let text = String(value ?? "");

      if (/^[=+\-@\t\r]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = sortedPayments.map((payment) => [
      payment.order_number,
      payment.customer_name,
      payment.phone,
      payment.total_amount,
      payment.payment_method,
      payment.transaction_id,
      payment.payment_status,
      payment.order_status,
      payment.created_at ? new Date(payment.created_at).toLocaleString() : "",
    ]);

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `RIVELUNE-${activeTab}-payments-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const summary = analytics?.summary || {};
  const methods = analytics?.paymentMethods || [];
  const trend = analytics?.dailyTrend || [];

  const monthlyCurrent = monthlyAnalytics?.currentMonth || {};
  const monthlyPrevious = monthlyAnalytics?.previousMonth || {};
  const monthlyGrowth = monthlyAnalytics?.growth || {};

  const getGrowthLabel = (current, previous, growth) => {
    const currentValue = Number(current || 0);
    const previousValue = Number(previous || 0);

    if (previousValue === 0 && currentValue > 0) return "New";
    if (previousValue === 0 && currentValue === 0) return "0%";

    const growthValue = Number(growth || 0);

    return `${growthValue > 0 ? "+" : ""}${growthValue.toFixed(1)}%`;
  };

  const getGrowthColor = (current, previous) => {
    if (Number(current || 0) > Number(previous || 0)) {
      return "text-emerald-600 bg-emerald-50";
    }

    if (Number(current || 0) < Number(previous || 0)) {
      return "text-rose-600 bg-rose-50";
    }

    return "text-slate-500 bg-slate-100";
  };

  const getGrowthIcon = (current, previous) => {
    if (Number(current || 0) > Number(previous || 0)) {
      return ArrowUpRight;
    }

    if (Number(current || 0) < Number(previous || 0)) {
      return ArrowDownRight;
    }

    return null;
  };

  const metrics = [
    {
      key: "orders",
      label: "Monthly Orders",
      current: monthlyCurrent.orders,
      previous: monthlyPrevious.orders,
      growth: monthlyGrowth.orders,
      icon: ShoppingBag,
      money: false,
    },
    {
      key: "orderValue",
      label: "Order Value",
      current: monthlyCurrent.orderValue,
      previous: monthlyPrevious.orderValue,
      growth: monthlyGrowth.orderValue,
      icon: CircleDollarSign,
      money: true,
    },
    {
      key: "verifiedWalletRevenue",
      label: "Verified Wallet Revenue",
      current: monthlyCurrent.verifiedWalletRevenue,
      previous: monthlyPrevious.verifiedWalletRevenue,
      growth: monthlyGrowth.verifiedWalletRevenue,
      icon: Wallet,
      money: true,
    },
  ];

  const currentMonthName = new Date().toLocaleString("en", {
    month: "long",
    year: "numeric",
  });

  const previousMonthName = new Date(
    new Date().getFullYear(),
    new Date().getMonth() - 1,
    1
  ).toLocaleString("en", {
    month: "long",
    year: "numeric",
  });

  const totalMethodOrders = methods.reduce(
    (total, item) => total + Number(item.total_orders || 0),
    0
  );

  const paymentMethodName = (method) => {
    const names = {
      cod: "Cash on Delivery",
      easypaisa: "Easypaisa",
      jazzcash: "JazzCash",
    };

    return names[method] || method?.toUpperCase() || "Unknown";
  };

  const methodColor = (method) => {
    const colors = {
      cod: "bg-amber-500",
      easypaisa: "bg-emerald-500",
      jazzcash: "bg-violet-500",
    };

    return colors[method] || "bg-slate-500";
  };

  const statCards = [
    {
      title: "Total Orders",
      value: summary.total_orders,
      icon: ShoppingBag,
      color: "bg-slate-100 text-slate-700",
      money: false,
    },
    {
      title: "Total Order Value",
      value: summary.total_order_value,
      icon: TrendingUp,
      color: "bg-emerald-50 text-emerald-600",
      money: true,
    },
    {
      title: "Verified Wallet",
      value: summary.verified_wallet_revenue,
      icon: Wallet,
      color: "bg-violet-50 text-violet-600",
      money: true,
    },
    {
      title: "Pending Reviews",
      value: summary.pending_payments,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
      money: false,
    },
  ];

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-slate-800 md:flex">
      {/* SIDEBAR */}
      <aside className="flex w-full flex-col border-r border-slate-200 bg-white md:fixed md:inset-y-0 md:left-0 md:w-[255px] md:overflow-y-auto">
        <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white">
            <Store size={21} />
          </div>

          <div>
            <h1 className="text-lg font-bold tracking-[0.18em] text-slate-900">
              RIVELUNE
            </h1>
            <p className="mt-0.5 text-[10px] font-semibold tracking-[0.2em] text-slate-400">
              ADMIN WORKSPACE
            </p>
          </div>
        </div>

        <div className="px-4 pt-7">
          <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.18em] text-slate-400">
            WORKSPACE
          </p>

          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = item.path === "/admin/payments";

              return (
                <button
                  key={item.label}
                  onClick={() => navigate(item.path)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition ${
                    active
                      ? "bg-slate-900 text-white shadow-sm"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                  {active && (
                    <ChevronRight size={15} className="ml-auto opacity-70" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-4">
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
            <div className="mb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-semibold text-emerald-700">
                Store is online
              </span>
            </div>

            <p className="text-xs leading-5 text-slate-500">
              Your storefront is ready and running smoothly.
            </p>

            <button
              onClick={() => navigate("/")}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-white py-2 text-xs font-semibold text-slate-700 transition hover:bg-emerald-100"
            >
              <Store size={14} />
              View Store
              <ArrowUpRight size={14} />
            </button>
          </div>

          <button
            onClick={logout}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <LogOut size={15} />
            Logout
          </button>

          <p className="mt-4 text-center text-[10px] text-slate-400">
            RIVELUNE ADMIN · 2026
          </p>
        </div>
      </aside>

      {/* MAIN AREA */}
      <main className="min-w-0 flex-1 md:ml-[255px]">
        {/* TOPBAR */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 sm:px-8">
          <div>
            <p className="text-xs text-slate-400">
              Workspace <span className="mx-1">/</span> Payments
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">
              Payment Management
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={refreshAll}
              disabled={analyticsLoading || loading}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={analyticsLoading || loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <div className="hidden items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 sm:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-medium text-emerald-700">
                Admin Workspace
              </span>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
              A
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] space-y-8 p-5 sm:p-8">
          {/* INTRO */}
          <section className="relative overflow-hidden rounded-2xl bg-slate-900 p-6 text-white sm:p-8">
            <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/[0.04]" />
            <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <span className="text-[10px] font-bold tracking-[0.22em] text-slate-400">
                  PAYMENT OPERATIONS
                </span>
                <h2 className="mt-3 text-2xl font-semibold sm:text-3xl">
                  Payment Review Center
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
                  Review customer payments, verify wallet transactions and
                  manage payment submissions from one place.
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm">
                <ShieldCheck size={19} />
                Secure Payment Management
              </div>
            </div>
          </section>

          {/* ERRORS */}
          {(analyticsError || monthlyError || error) && (
            <div className="space-y-2">
              {[analyticsError, monthlyError, error].filter(Boolean).map(
                (message, index) => (
                  <div
                    key={index}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
                  >
                    <span>{message}</span>
                    <button
                      onClick={refreshAll}
                      className="font-semibold underline"
                    >
                      Retry
                    </button>
                  </div>
                )
              )}
            </div>
          )}

          {/* ANALYTICS */}
          <section>
            <div className="mb-4">
              <h3 className="text-base font-bold text-slate-900">
                Payment Overview
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Your key payment metrics at a glance
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {statCards.map((stat) => {
                const Icon = stat.icon;

                return (
                  <article
                    key={stat.title}
                    className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-xs font-medium text-slate-500">
                          {stat.title}
                        </p>
                        <h3 className="mt-3 text-xl font-bold tracking-tight text-slate-900">
                          {analyticsLoading
                            ? "..."
                            : stat.money
                              ? formatPKR(stat.value)
                              : Number(stat.value || 0).toLocaleString()}
                        </h3>
                      </div>

                      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}>
                        <Icon size={20} />
                      </div>
                    </div>
                    <p className="mt-3 text-xs text-slate-400">
                      {stat.title === "Total Orders"
                        ? "All orders placed"
                        : stat.title === "Total Order Value"
                          ? "All order amounts combined"
                          : stat.title === "Verified Wallet"
                            ? "Confirmed wallet payments"
                            : "Awaiting payment verification"}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>

          {/* PAYMENT STATUS */}
          <section>
            <div className="mb-4">
              <h3 className="text-base font-bold text-slate-900">
                Wallet Payment Status
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Overview of payment verification activity
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                {
                  title: "Pending Wallet",
                  count: summary.pending_payments,
                  icon: Clock,
                  color: "text-amber-600 bg-amber-50",
                },
                {
                  title: "Verified Wallet",
                  count: summary.verified_payments,
                  icon: CheckCircle,
                  color: "text-emerald-600 bg-emerald-50",
                },
                {
                  title: "Rejected Wallet",
                  count: summary.rejected_payments,
                  icon: XCircle,
                  color: "text-rose-600 bg-rose-50",
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        {item.title}
                      </p>
                      <h3 className="mt-2 text-2xl font-bold text-slate-900">
                        {analyticsLoading ? "..." : item.count || 0}
                      </h3>
                    </div>
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}>
                      <Icon size={20} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* MONTHLY INSIGHTS */}
          <section>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Monthly Insights
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Compare this month with the previous month
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-500">
                <CalendarDays size={14} />
                {currentMonthName} vs {previousMonthName}
              </div>
            </div>

            {monthlyLoading ? (
              <div className="flex h-32 items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm text-slate-400">
                <LoaderCircle className="mr-2 animate-spin" size={18} />
                Loading monthly insights...
              </div>
            ) : monthlyError ? (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
                {monthlyError}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {metrics.map((item) => {
                  const Icon = item.icon;
                  const GrowthIcon = getGrowthIcon(
                    item.current,
                    item.previous
                  );

                  return (
                    <div
                      key={item.key}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-medium text-slate-500">
                          {item.label}
                        </p>
                        <Icon size={19} className="text-slate-400" />
                      </div>

                      <h4 className="mt-4 text-xl font-bold text-slate-900">
                        {item.money
                          ? formatPKR(item.current)
                          : Number(item.current || 0).toLocaleString()}
                      </h4>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${getGrowthColor(item.current, item.previous)}`}>
                          {GrowthIcon && <GrowthIcon size={13} />}
                          {getGrowthLabel(
                            item.current,
                            item.previous,
                            item.growth
                          )}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          vs previous month
                        </span>
                      </div>

                      <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-400">
                        Previous:{" "}
                        {item.money
                          ? formatPKR(item.previous)
                          : Number(item.previous || 0).toLocaleString()}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* CHART AND METHODS */}
          <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    7-Day Order Trend
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Daily order value based on order date
                  </p>
                </div>
                <TrendingUp size={19} className="text-slate-400" />
              </div>

              {analyticsLoading ? (
                <div className="flex h-48 items-center justify-center text-sm text-slate-400">
                  Loading chart data...
                </div>
              ) : (
                <RevenueTrendChart data={trend} />
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Payment Methods
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Order distribution by payment type
                  </p>
                </div>
                <CreditCard size={19} className="text-slate-400" />
              </div>

              {analyticsLoading ? (
                <div className="py-12 text-center text-sm text-slate-400">
                  Loading payment methods...
                </div>
              ) : methods.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-400">
                  No payment method data available.
                </div>
              ) : (
                <div className="space-y-6">
                  {methods.map((method) => {
                    const count = Number(method.total_orders || 0);
                    const percentage = totalMethodOrders
                      ? (count / totalMethodOrders) * 100
                      : 0;

                    return (
                      <div key={method.payment_method}>
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                            <span className={`h-2.5 w-2.5 rounded-full ${methodColor(method.payment_method)}`} />
                            {paymentMethodName(method.payment_method)}
                          </div>
                          <span className="text-xs font-semibold text-slate-500">
                            {count} orders
                          </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full transition-all ${methodColor(method.payment_method)}`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>

                        <div className="mt-2 flex justify-between text-xs text-slate-400">
                          <span>{percentage.toFixed(1)}% of orders</span>
                          <span>{formatPKR(method.total_amount)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* PAYMENT COUNTS */}
          <section>
            <div className="mb-4">
              <h3 className="text-base font-bold text-slate-900">
                Payment Records
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Review, verify and manage customer payment submissions
              </p>
            </div>

            <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                {
                  label: "Pending Reviews",
                  count: pendingCount,
                  icon: Clock,
                  color: "text-amber-600 bg-amber-50",
                },
                {
                  label: "Verified Payments",
                  count: verifiedCount,
                  icon: CheckCircle,
                  color: "text-emerald-600 bg-emerald-50",
                },
                {
                  label: "Rejected Payments",
                  count: rejectedCount,
                  icon: XCircle,
                  color: "text-rose-600 bg-rose-50",
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}>
                      <Icon size={19} />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">{item.label}</p>
                      <strong className="text-xl text-slate-900">
                        {item.count}
                      </strong>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {/* TABS */}
              <div className="flex flex-wrap gap-2 border-b border-slate-100 p-4 sm:px-5">
                {[
                  {
                    key: "pending",
                    label: "Pending",
                    count: pendingCount,
                    icon: Clock,
                  },
                  {
                    key: "verified",
                    label: "Verified",
                    count: verifiedCount,
                    icon: CheckCircle,
                  },
                  {
                    key: "rejected",
                    label: "Rejected",
                    count: rejectedCount,
                    icon: XCircle,
                  },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.key;

                  return (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key)}
                      className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                        active
                          ? "bg-slate-900 text-white"
                          : "bg-slate-50 text-slate-500 hover:bg-slate-100"
                      }`}
                    >
                      <Icon size={15} />
                      {tab.label}
                      <span className={active ? "text-slate-300" : "text-slate-400"}>
                        ({tab.count})
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* SEARCH AND FILTERS */}
              <div className="space-y-4 border-b border-slate-100 p-4 sm:p-5">
                <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
                  <div className="relative min-w-0 flex-1">
                    <Search
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      placeholder="Search order, customer, phone or transaction ID..."
                      value={paymentSearch}
                      onChange={(e) => setPaymentSearch(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-xs outline-none transition focus:border-slate-400 focus:bg-white"
                    />
                    {paymentSearch && (
                      <button
                        onClick={() => setPaymentSearch("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-900"
                        aria-label="Clear search"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Filter size={15} className="text-slate-400" />
                    <select
                      value={paymentSort}
                      onChange={(e) => setPaymentSort(e.target.value)}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs text-slate-600 outline-none"
                    >
                      <option value="newest">Newest First</option>
                      <option value="oldest">Oldest First</option>
                      <option value="highest">Highest Amount</option>
                      <option value="lowest">Lowest Amount</option>
                    </select>
                  </div>

                  <button
                    onClick={handleExportPayments}
                    disabled={!sortedPayments.length}
                    className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-xs font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Download size={15} />
                    Export CSV
                  </button>
                </div>

                <div className="flex flex-wrap items-end gap-3">
                  <div>
                    <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      From
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      max={endDate || undefined}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-600 outline-none focus:border-slate-400"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      To
                    </label>
                    <input
                      type="date"
                      value={endDate}
                      min={startDate || undefined}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-600 outline-none focus:border-slate-400"
                    />
                  </div>

                  {(startDate || endDate) && (
                    <button
                      onClick={() => {
                        setStartDate("");
                        setEndDate("");
                      }}
                      className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50"
                    >
                      <X size={14} />
                      Clear Dates
                    </button>
                  )}

                  <span className="ml-auto text-xs text-slate-400">
                    {filteredPayments.length} result
                    {filteredPayments.length !== 1 ? "s" : ""}
                  </span>
                </div>
              </div>

              {/* ACTION MESSAGES */}
              {actionError && !rejectPayment && (
                <div className="m-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                  {actionError}
                </div>
              )}

              {actionSuccess && (
                <div className="m-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
                  <CheckCircle className="mr-2 inline" size={16} />
                  {actionSuccess}
                </div>
              )}

              {/* PAYMENT CONTENT */}
              <div className="p-4 sm:p-5">
                {loading ? (
                  <div className="flex min-h-56 flex-col items-center justify-center text-slate-400">
                    <LoaderCircle size={30} className="animate-spin" />
                    <p className="mt-3 text-sm">Loading payment records...</p>
                  </div>
                ) : error ? (
                  <div className="flex min-h-48 flex-col items-center justify-center text-rose-500">
                    <XCircle size={30} />
                    <p className="mt-3 text-sm font-semibold">
                      Unable to load payments
                    </p>
                    <p className="mt-1 text-xs">{error}</p>
                    <button
                      onClick={refreshAll}
                      className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
                    >
                      Try Again
                    </button>
                  </div>
                ) : filteredPayments.length === 0 ? (
                  <div className="flex min-h-56 flex-col items-center justify-center text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                      <CreditCard size={25} />
                    </div>
                    <h3 className="mt-4 text-sm font-bold text-slate-800">
                      No Payments Found
                    </h3>
                    <p className="mt-2 max-w-sm text-xs leading-5 text-slate-400">
                      No payment records match the selected category or filters.
                    </p>
                    {(paymentSearch || startDate || endDate) && (
                      <button
                        onClick={() => {
                          setPaymentSearch("");
                          setStartDate("");
                          setEndDate("");
                        }}
                        className="mt-4 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        Clear Filters
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                    {sortedPayments.map((payment) => (
                      <article
                        key={payment.id}
                        className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-slate-300 hover:shadow-sm"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                          <div>
                            <span className="text-[10px] font-bold tracking-wider text-slate-400">
                              ORDER NUMBER
                            </span>
                            <h3 className="mt-1 text-lg font-bold text-slate-900">
                              #{payment.order_number}
                            </h3>
                          </div>

                          <strong className="text-lg font-bold text-slate-900">
                            {formatPKR(payment.total_amount)}
                          </strong>
                        </div>

                        <div className="grid grid-cols-1 gap-x-4 gap-y-4 py-4 sm:grid-cols-2">
                          {[
                            ["Customer", payment.customer_name],
                            ["Phone", payment.phone],
                            [
                              "Payment Method",
                              paymentMethodName(payment.payment_method),
                            ],
                            [
                              "Transaction ID",
                              payment.transaction_id || "Not provided",
                            ],
                            ["Payment Status", payment.payment_status],
                            ["Order Status", payment.order_status],
                            ["Date", formatDate(payment.created_at)],
                          ].map(([label, value]) => (
                            <div key={label} className="min-w-0">
                              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                {label}
                              </p>
                              <p className="mt-1 break-words text-xs font-medium text-slate-700">
                                {value || "-"}
                              </p>
                            </div>
                          ))}
                        </div>

                        {payment.payment_review_notes && (
                          <div className="mb-4 rounded-xl border border-rose-100 bg-rose-50 p-3">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-rose-500">
                              Review Notes
                            </p>
                            <p className="mt-1 text-xs text-rose-700">
                              {payment.payment_review_notes}
                            </p>
                          </div>
                        )}

                        {payment.payment_proof && (
                          <button
                            onClick={() => handleViewProof(payment)}
                            className="mb-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                          >
                            <Eye size={15} />
                            View Payment Proof
                          </button>
                        )}

                        {activeTab === "pending" && (
                          <div className="flex flex-col gap-2 border-t border-slate-100 pt-4 sm:flex-row">
                            <button
                              onClick={() => handleVerifyPayment(payment)}
                              disabled={actionLoading === payment.id}
                              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                            >
                              <CheckCircle size={15} />
                              {actionLoading === payment.id
                                ? "Processing..."
                                : "Verify Payment"}
                            </button>

                            <button
                              onClick={() => handleRejectPayment(payment)}
                              disabled={actionLoading === payment.id}
                              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
                            >
                              <XCircle size={15} />
                              Reject Payment
                            </button>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* FOOTER */}
          <footer className="flex flex-col gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 RIVELUNE Admin Workspace</p>
            <p>Payment Management · Secure Administration</p>
          </footer>
        </div>
      </main>

      {/* PAYMENT PROOF MODAL */}
      {(proofLoading || proofUrl || proofError) && (
        <div
          onClick={closeProofViewer}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-3xl overflow-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
          >
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Payment Proof
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Order #{proofOrderNumber}
                </p>
              </div>

              <button
                onClick={closeProofViewer}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:bg-slate-50"
                aria-label="Close payment proof"
              >
                <X size={18} />
              </button>
            </div>

            {proofLoading && (
              <div className="flex min-h-64 flex-col items-center justify-center text-slate-400">
                <LoaderCircle size={32} className="animate-spin" />
                <p className="mt-3 text-sm">Loading payment proof...</p>
              </div>
            )}

            {proofError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-center text-sm text-rose-600">
                <XCircle size={28} className="mx-auto" />
                <p className="mt-2">{proofError}</p>
              </div>
            )}

            {proofUrl && (
              <div className="text-center">
                <img
                  src={proofUrl}
                  alt="Customer payment proof"
                  className="mx-auto block max-h-[65vh] max-w-full rounded-xl border border-slate-200 bg-slate-50 object-contain"
                />
                <p className="mt-4 text-xs text-slate-400">
                  <ImageIcon className="mr-1 inline" size={14} />
                  Securely loaded payment image
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* REJECT PAYMENT MODAL */}
      {rejectPayment && (
        <div
          onClick={closeRejectModal}
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-7"
          >
            <div className="mb-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold tracking-wider text-rose-500">
                  PAYMENT REVIEW
                </span>
                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  Reject Payment
                </h2>
              </div>

              <button
                onClick={closeRejectModal}
                disabled={actionLoading === rejectPayment.id}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 disabled:opacity-50"
                aria-label="Close rejection modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Order Number
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900">
                #{rejectPayment.order_number}
              </p>
            </div>

            <label
              htmlFor="payment-rejection-reason"
              className="mb-2 block text-xs font-semibold text-slate-700"
            >
              Rejection Reason <span className="text-rose-500">*</span>
            </label>

            <textarea
              id="payment-rejection-reason"
              value={rejectionReason}
              onChange={(e) => {
                setRejectionReason(e.target.value);
                if (actionError) setActionError("");
              }}
              disabled={actionLoading === rejectPayment.id}
              placeholder="Enter the reason for rejecting this payment..."
              rows={4}
              className="w-full resize-y rounded-xl border border-slate-200 p-3 text-sm outline-none transition focus:border-slate-400 disabled:bg-slate-50"
            />

            {actionError && (
              <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                {actionError}
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                onClick={closeRejectModal}
                disabled={actionLoading === rejectPayment.id}
                className="rounded-xl border border-slate-200 px-5 py-3 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={submitRejectPayment}
                disabled={
                  !rejectionReason.trim() ||
                  actionLoading === rejectPayment.id
                }
                className="rounded-xl bg-rose-600 px-5 py-3 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {actionLoading === rejectPayment.id
                  ? "Processing..."
                  : "Confirm Rejection"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPayments;
