
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ArrowRight,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const loginData = {
        email: form.email.trim().toLowerCase(),
        password: form.password,
      };

      // STEP 1: Try Admin Login
      const adminResponse = await fetch(
        `${API_URL}/admin/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(loginData),
        }
      );

      const adminData = await adminResponse.json();

      if (adminResponse.ok && adminData.success && adminData.token) {
        // Clear old customer session
        sessionStorage.removeItem("rivelune_customer_token");
        sessionStorage.removeItem("rivelune_customer");

        // Save Admin session
        sessionStorage.setItem(
          "rivelune_admin_token",
          adminData.token
        );

        sessionStorage.setItem(
          "rivelune_admin",
          JSON.stringify(adminData.admin)
        );

        navigate("/admin/dashboard", { replace: true });
        return;
      }

      // STEP 2: If Admin login fails, try Customer Login
      const customerResponse = await fetch(
        `${API_URL}/customer-auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(loginData),
        }
      );

      const customerData = await customerResponse.json();

      if (
        !customerResponse.ok ||
        !customerData.success ||
        !customerData.token
      ) {
        throw new Error(
          customerData.message ||
          adminData.message ||
          "Invalid email or password."
        );
      }

      // Clear old Admin session
      sessionStorage.removeItem("rivelune_admin_token");
      sessionStorage.removeItem("rivelune_admin");

      // Save Customer session
      sessionStorage.setItem(
        "rivelune_customer_token",
        customerData.token
      );

      sessionStorage.setItem(
        "rivelune_customer",
        JSON.stringify(customerData.customer)
      );

      navigate("/", { replace: true });
    } catch (err) {
      setError(
        err.message || "Unable to login. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-7 sm:p-10">

          <div className="text-center mb-8">
            <Link
              to="/"
              className="text-3xl font-bold tracking-[0.2em] text-slate-900"
            >
              RIVELUNE
            </Link>

            <p className="text-xs tracking-[0.25em] text-slate-400 mt-2">
              ELEVATE YOUR STYLE
            </p>

            <h1 className="text-2xl font-semibold text-slate-900 mt-8">
              Welcome Back
            </h1>

            <p className="text-sm text-slate-500 mt-2">
              Sign in to access your account.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  autoComplete="username"
                  required
                  className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-12 text-sm outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((prev) => !prev)
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-slate-900 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing In..." : "Sign In"}

              {!loading && <ArrowRight size={17} />}
            </button>
          </form>

          <div className="mt-7 text-center text-sm text-slate-500">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-slate-900 hover:underline"
            >
              Create Account
            </Link>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-5 text-center">
            <Link
              to="/"
              className="text-sm text-slate-500 hover:text-slate-900"
            >
              ← Back to Homepage
            </Link>
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 mt-6">
          © {new Date().getFullYear()} RIVELUNE. All rights reserved.
        </p>
      </div>
    </div>
  );
}
