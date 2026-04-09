"use client";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { Building2, ChevronDown, MessageSquareQuote, Send } from "lucide-react";
import StatusMessage from "../../component/StatusMessage";

const normalizeKey = (label) =>
  label.toLowerCase().trim().replace(/\s+/g, "_");

export default function OrganizationFeedbackPage() {
  const params = useParams();
  const org = useMemo(() => (params?.org || "").toString(), [params]);

  const [formSchema, setFormSchema] = useState([]);
  const [responses, setResponses] = useState({});
  const [initialLoading, setInitialLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({
    type: "",
    message: ""
  });

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_API_URL || !org) {
      return;
    }

    const fetchSchema = async () => {
      try {
        setInitialLoading(true);
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/feedback/${encodeURIComponent(org)}/form`);
        const data = await res.json();

        if (!res.ok) {
          setStatus({ type: "error", message: data.msg || "Failed to load form" });
          return;
        }

        setFormSchema(data.formSchema || []);
      } catch {
        setStatus({ type: "error", message: "Unable to reach server. Please try again." });
      } finally {
        setInitialLoading(false);
      }
    };

    fetchSchema();
  }, [org]);

  const setResponse = (label, value) => {
    const key = normalizeKey(label);
    setResponses((prev) => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: "", message: "" });

    if (!process.env.NEXT_PUBLIC_API_URL) {
      setStatus({ type: "error", message: "API URL is not configured." });
      return;
    }

    if (!org) {
      setStatus({ type: "error", message: "Invalid organization URL." });
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/feedback/${encodeURIComponent(org)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ responses })
      });

      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: "error", message: data.msg || "Failed to submit feedback" });
        return;
      }

      setStatus({ type: "success", message: "Feedback submitted successfully!" });
      setResponses({});
    } catch {
      setStatus({ type: "error", message: "Unable to reach server. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen app-bg flex items-center justify-center p-4 md:p-6">
      <form
        onSubmit={handleSubmit}
        className="glass-surface p-6 md:p-7 rounded-2xl w-full max-w-2xl fade-up"
      >
        <div className="mb-5">
          <span className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-widest bg-surface border border-surface text-muted">
            <MessageSquareQuote size={14} />
            Anonymous Form
          </span>
          <h2 className="text-2xl md:text-3xl font-semibold mt-3">Share your feedback</h2>
          <p className="text-sm text-muted mt-2 inline-flex items-center gap-2">
            <Building2 size={15} />
            Organization: {org}
          </p>
        </div>

        {initialLoading && (
          <p className="text-sm text-muted mb-3">Loading form...</p>
        )}

        {!initialLoading && formSchema.map((field, fieldIndex) => {
          const key = normalizeKey(field.label);
          const value = responses[key] ?? "";
          const delayStyle = { animationDelay: `${Math.min(fieldIndex, 8) * 40}ms` };

          if (field.type === "textarea") {
            return (
              <div className="mb-4 fade-up" key={key} style={delayStyle}>
                <label className="block text-sm font-medium mb-1.5 text-muted">{field.label}</label>
                <textarea
                  className="input-premium min-h-28"
                  value={value}
                  placeholder="Type your response"
                  onChange={(e) => setResponse(field.label, e.target.value)}
                />
              </div>
            );
          }

          if (field.type === "dropdown") {
            return (
              <div className="mb-4 fade-up" key={key} style={delayStyle}>
                <label className="block text-sm font-medium mb-1.5 text-muted">{field.label}</label>
                <div className="relative">
                  <select
                    className="input-premium appearance-none pr-10"
                    value={value}
                    onChange={(e) => setResponse(field.label, e.target.value)}
                  >
                    <option value="">Select an option</option>
                    {(field.options || []).map((option) => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                  <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
                </div>
              </div>
            );
          }

          if (field.type === "rating") {
            return (
              <div className="mb-4 fade-up" key={key} style={delayStyle}>
                <label className="block text-sm font-medium mb-1.5 text-muted">{field.label}</label>
                <div className="grid grid-cols-5 gap-2">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      type="button"
                      key={rating}
                      className={`h-11 rounded-xl text-sm font-semibold border ${Number(value) === rating ? "bg-[linear-gradient(135deg,var(--accent),var(--accent-strong))] border-transparent text-white" : "border-surface bg-surface"}`}
                      onClick={() => setResponse(field.label, rating)}
                    >
                      {rating}
                    </button>
                  ))}
                </div>
              </div>
            );
          }

          return (
            <div className="mb-4 fade-up" key={key} style={delayStyle}>
              <label className="block text-sm font-medium mb-1.5 text-muted">{field.label}</label>
              <input
                type="text"
                className="input-premium"
                placeholder={`Enter ${field.label.toLowerCase()}`}
                value={value}
                onChange={(e) => setResponse(field.label, e.target.value)}
              />
            </div>
          );
        })}

        <button className="w-full btn-premium btn-primary disabled:opacity-60 inline-flex items-center justify-center gap-2 mt-1" disabled={loading || initialLoading}>
          <Send size={16} />
          {loading ? "Submitting..." : "Submit"}
        </button>

        <StatusMessage type={status.type} message={status.message} className="mt-3" />
      </form>
    </div>
  );
}
