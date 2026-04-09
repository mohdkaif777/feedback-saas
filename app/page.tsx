"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Building2, LogIn, Sparkles, UserPlus } from "lucide-react";

export default function Home() {
  const router = useRouter();
  const [organizationName, setOrganizationName] = useState("");

  const openFeedbackForm = () => {
    const org = organizationName.trim().toLowerCase();
    if (!org) {
      return;
    }

    router.push(`/feedback/${encodeURIComponent(org)}`);
  };

  return (
    <div className="min-h-screen app-bg flex items-center justify-center p-4 md:p-6">
      <div className="glass-surface p-6 md:p-8 rounded-2xl w-full max-w-2xl fade-up">
        <span className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-widest bg-surface border border-surface text-muted">
          <Sparkles size={14} />
          Customer Insights
        </span>
        <h1 className="text-3xl md:text-4xl font-semibold mt-4 mb-2">Anonymous Feedback Box</h1>
        <p className="text-muted mb-6">
          Enter an organization name to open the feedback form.
        </p>

        <div className="flex flex-col sm:flex-row gap-2 mb-6">
          <label className="relative flex-1">
            <Building2 size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              placeholder="organization-name"
              className="input-premium input-with-icon"
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
            />
          </label>
          <button
            onClick={openFeedbackForm}
            className="btn-premium btn-primary inline-flex items-center justify-center gap-2"
          >
            <ArrowRight size={16} />
            Open
          </button>
        </div>

        <div className="border-t border-surface pt-4">
          <p className="text-muted mb-2">Admin access</p>
          <div className="flex gap-2">
            <button
              onClick={() => router.push("/admin/login")}
              className="btn-premium btn-primary inline-flex items-center gap-2"
            >
              <LogIn size={15} />
              Login
            </button>
            <button
              onClick={() => router.push("/admin/register")}
              className="btn-premium btn-secondary inline-flex items-center gap-2"
            >
              <UserPlus size={15} />
              Register
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
