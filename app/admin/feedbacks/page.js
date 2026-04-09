"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, Download, Search, Trash2, MailOpen } from "lucide-react";
import AdminShell from "../../component/AdminShell";
import StatusMessage from "../../component/StatusMessage";
import useAdminSession from "../../component/useAdminSession";
import { requestJson } from "../../component/requestJson";

const formatDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Unknown";
  }

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(date);
};

const responseText = (responses = {}) =>
  Object.entries(responses)
    .map(([key, value]) => `${key}: ${value}`)
    .join(" ")
    .toLowerCase();

const exportCsv = (rows) => {
  if (!rows.length) {
    return;
  }

  const allKeys = new Set(["createdAt", "isRead"]);
  rows.forEach((row) => {
    Object.keys(row.responses || {}).forEach((key) => allKeys.add(key));
  });

  const headers = Array.from(allKeys);
  const csvLines = [headers.join(",")];

  for (const row of rows) {
    const line = headers.map((key) => {
      const rawValue = key in row ? row[key] : row.responses?.[key] ?? "";
      const escaped = String(rawValue).replace(/"/g, '""');
      return `"${escaped}"`;
    });
    csvLines.push(line.join(","));
  }

  const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "feedback-export.csv";
  link.click();
  URL.revokeObjectURL(url);
};

export default function FeedbacksPage() {
  const { ready, admin, authHeaders, logout } = useAdminSession();
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [status, setStatus] = useState({ type: "", message: "" });

  const fetchFeedbacks = useCallback(async () => {
    if (!process.env.NEXT_PUBLIC_API_URL) {
      return;
    }

    try {
      setLoading(true);
      const { response: res, data } = await requestJson(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/feedback`,
        { headers: authHeaders }
      );

      if (res.status === 401) {
        logout();
        return;
      }

      if (!res.ok) {
        setStatus({ type: "error", message: data.msg || "Failed to fetch feedback" });
        return;
      }

      setFeedbacks(data);
    } catch (error) {
      if (error.name === "AbortError") {
        setStatus({ type: "error", message: "Request timed out. Please try again." });
      } else {
        setStatus({ type: "error", message: "Unable to reach server" });
      }
    } finally {
      setLoading(false);
    }
  }, [authHeaders, logout]);

  useEffect(() => {
    if (!ready) {
      return;
    }

    if (!process.env.NEXT_PUBLIC_API_URL) {
      setStatus({ type: "error", message: "API URL is not configured." });
      setLoading(false);
      return;
    }

    fetchFeedbacks();
  }, [ready, fetchFeedbacks]);

  const filteredFeedbacks = useMemo(() => {
    const now = Date.now();

    return feedbacks.filter((item) => {
      const text = responseText(item.responses);
      const queryMatch = !query || text.includes(query.toLowerCase());

      const statusMatch =
        statusFilter === "all" ||
        (statusFilter === "read" && item.isRead) ||
        (statusFilter === "unread" && !item.isRead);

      let dateMatch = true;
      if (dateFilter === "7d") {
        dateMatch = new Date(item.createdAt).getTime() >= now - 7 * 24 * 60 * 60 * 1000;
      }
      if (dateFilter === "30d") {
        dateMatch = new Date(item.createdAt).getTime() >= now - 30 * 24 * 60 * 60 * 1000;
      }

      return queryMatch && statusMatch && dateMatch;
    });
  }, [feedbacks, query, statusFilter, dateFilter]);

  const markAsRead = async (id) => {
    try {
      const { response: res, data } = await requestJson(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/feedback/${id}/read`,
        {
          method: "PATCH",
          headers: authHeaders
        }
      );

      if (res.status === 401) {
        logout();
        return;
      }

      if (!res.ok) {
        setStatus({ type: "error", message: data.msg || "Unable to mark as read" });
        return;
      }

      setFeedbacks((prev) => prev.map((item) => (item._id === id ? { ...item, isRead: true } : item)));
    } catch (error) {
      if (error.name === "AbortError") {
        setStatus({ type: "error", message: "Request timed out. Please try again." });
      } else {
        setStatus({ type: "error", message: "Unable to reach server" });
      }
    }
  };

  const deleteFeedback = async (id) => {
    try {
      const { response: res, data } = await requestJson(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/feedback/${id}`,
        {
          method: "DELETE",
          headers: authHeaders
        }
      );

      if (res.status === 401) {
        logout();
        return;
      }

      if (!res.ok) {
        setStatus({ type: "error", message: data.msg || "Unable to delete feedback" });
        return;
      }

      setFeedbacks((prev) => prev.filter((item) => item._id !== id));
      setStatus({ type: "success", message: "Feedback deleted" });
    } catch (error) {
      if (error.name === "AbortError") {
        setStatus({ type: "error", message: "Request timed out. Please try again." });
      } else {
        setStatus({ type: "error", message: "Unable to reach server" });
      }
    }
  };

  if (!ready) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <AdminShell
      title="Feedbacks"
      subtitle="Search, filter, and manage feedback entries"
      organizationName={admin?.organizationName}
      onLogout={logout}
    >
      <StatusMessage type={status.type} message={status.message} className="mb-3" />

      <div className="card-premium p-4 mb-5 fade-up">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <label className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              className="input-premium input-with-icon"
              placeholder="Search by response values"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>

          <select
            className="input-premium"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All status</option>
            <option value="read">Read</option>
            <option value="unread">Unread</option>
          </select>

          <label className="relative">
            <CalendarDays size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <select
              className="input-premium input-with-icon"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            >
              <option value="all">All dates</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
            </select>
          </label>

          <button
            onClick={() => exportCsv(filteredFeedbacks)}
            className="btn-premium btn-primary inline-flex items-center justify-center gap-2"
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </div>

      {loading && (
        <div className="space-y-3 fade-up">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="card-premium p-4 skeleton-shimmer h-28" />
          ))}
        </div>
      )}

      {!loading && filteredFeedbacks.length === 0 && (
        <div className="rounded-xl border border-dashed border-surface p-8 text-center text-muted card-premium">
          No feedback matched your filters.
        </div>
      )}

      <div className="space-y-3 fade-up">
        {!loading && filteredFeedbacks.map((item) => (
          <div key={item._id} className="card-premium p-4 hover:-translate-y-0.5">
            <div className="flex items-center justify-between gap-3 mb-3">
              <p className="text-sm text-muted">{formatDate(item.createdAt)}</p>
              <span className={`text-xs px-2 py-1 rounded-full ${item.isRead ? "bg-emerald-500/15 text-emerald-500" : "bg-amber-500/15 text-amber-500"}`}>
                {item.isRead ? "Read" : "Unread"}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
              {Object.entries(item.responses || {}).map(([key, value]) => (
                <div key={key} className="soft-surface rounded-lg p-2.5">
                  <p className="text-xs uppercase text-muted">{key.replaceAll("_", " ")}</p>
                  <p className="font-medium">{String(value)}</p>
                </div>
              ))}
            </div>

            <div className="flex gap-2 mt-4">
              {!item.isRead && (
                <button
                  onClick={() => markAsRead(item._id)}
                  className="btn-premium btn-primary inline-flex items-center gap-2"
                >
                  <MailOpen size={15} />
                  Mark as read
                </button>
              )}
              <button
                onClick={() => deleteFeedback(item._id)}
                className="btn-premium bg-rose-500 text-white inline-flex items-center gap-2 hover:-translate-y-0.5"
              >
                <Trash2 size={15} />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </AdminShell>
  );
}

