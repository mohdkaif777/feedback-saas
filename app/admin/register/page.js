"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { User, Mail, Lock, Building2, UserPlus, LogIn } from "lucide-react";
import StatusMessage from "../../component/StatusMessage";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    organizationName: ""
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({
    type: "",
    message: ""
  });

  const handleChange = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: "", message: "" });

    if (!process.env.NEXT_PUBLIC_API_URL) {
      setStatus({
        type: "error",
        message: "API URL is not configured."
      });
      return;
    }

    const payload = {
      ...form,
      organizationName: form.organizationName.trim().toLowerCase()
    };

    try {
      setLoading(true);
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        setStatus({
          type: "error",
          message: data.msg || "Registration failed"
        });
        return;
      }

      setStatus({
        type: "success",
        message: "Registration successful. You can now log in."
      });

      setTimeout(() => {
        router.push("/admin/login");
      }, 1200);
    } catch {
      setStatus({
        type: "error",
        message: "Unable to reach server. Please try again."
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen app-bg flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="glass-surface p-6 md:p-7 rounded-2xl w-full max-w-md fade-up">
        <h2 className="mb-4 text-2xl font-semibold">Admin Registration</h2>

        <StatusMessage type={status.type} message={status.message} className="mb-3" />

        <label className="relative mb-2 block">
          <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            placeholder="Username"
            className="input-premium input-with-icon"
            value={form.username}
            onChange={(e) => handleChange("username", e.target.value)}
            required
          />
        </label>

        <label className="relative mb-2 block">
          <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="email"
            placeholder="Email"
            className="input-premium input-with-icon"
            value={form.email}
            onChange={(e) => handleChange("email", e.target.value)}
            required
          />
        </label>

        <label className="relative mb-2 block">
          <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="password"
            placeholder="Password"
            className="input-premium input-with-icon"
            value={form.password}
            onChange={(e) => handleChange("password", e.target.value)}
            required
          />
        </label>

        <label className="relative mb-3 block">
          <Building2 size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            placeholder="Organization Name (example: acme-team)"
            className="input-premium input-with-icon"
            value={form.organizationName}
            onChange={(e) => handleChange("organizationName", e.target.value)}
            required
          />
        </label>

        <button
          className="btn-premium btn-primary w-full disabled:opacity-60 inline-flex items-center justify-center gap-2"
          disabled={loading}
        >
          <UserPlus size={16} />
          {loading ? "Registering..." : "Register"}
        </button>

        <p className="text-sm mt-3 text-muted">
          Already have an account?{" "}
          <button
            type="button"
            onClick={() => router.push("/admin/login")}
            className="inline-flex items-center gap-1 underline"
          >
            <LogIn size={14} />
            Login
          </button>
        </p>
      </form>
    </div>
  );
}

