"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogIn, Mail, Lock, UserPlus } from "lucide-react";
import StatusMessage from "../../component/StatusMessage";

export default function Login() {
  const [form, setForm] = useState({
    email: "",
    password: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!process.env.NEXT_PUBLIC_API_URL) {
      setError("API URL is not configured.");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(form)
        }
      );

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("token", data.token);
        window.dispatchEvent(new Event("token-change"));
        router.push("/admin/dashboard");
      } else {
        setError(data.msg || "Login failed");
      }
    } catch {
      setError("Unable to reach server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen app-bg flex items-center justify-center p-4">
      <form onSubmit={handleLogin} className="glass-surface p-6 md:p-7 rounded-2xl w-full max-w-md fade-up">
        <h2 className="mb-4 text-2xl font-semibold">Admin Login</h2>

        <StatusMessage type="error" message={error} className="mb-2" />

        <label className="relative mb-2.5 block">
          <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="email"
            placeholder="Email"
            className="input-premium input-with-icon"
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
          />
        </label>

        <label className="relative mb-3 block">
          <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="password"
            placeholder="Password"
            className="input-premium input-with-icon"
            value={form.password}
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
          />
        </label>

        <button
          className="btn-premium btn-primary w-full disabled:opacity-60 inline-flex items-center justify-center gap-2"
          disabled={loading}
        >
          <LogIn size={16} />
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="text-sm mt-3 text-muted">
          New admin?{" "}
          <button
            type="button"
            onClick={() => router.push("/admin/register")}
            className="inline-flex items-center gap-1 underline"
          >
            <UserPlus size={14} />
            Register
          </button>
        </p>
      </form>
    </div>
  );
}
