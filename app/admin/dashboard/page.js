"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip
} from "recharts";
import { Copy, Link2, MessageCircle, MailCheck, MailWarning, ExternalLink, QrCode, Download } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import AdminShell from "../../component/AdminShell";
import LoadingCard from "../../component/LoadingCard";
import StatusMessage from "../../component/StatusMessage";
import useAdminSession from "../../component/useAdminSession";
import { requestJson } from "../../component/requestJson";

export default function DashboardPage() {
  const { ready, admin, authHeaders, logout } = useAdminSession();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [chartWidth, setChartWidth] = useState(780);
  const qrCanvasRef = useRef(null);

  const organizationName = admin?.organizationName || "";

  const baseAppUrl = useMemo(() => {
    const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
    if (configured) {
      return configured.replace(/\/$/, "");
    }

    if (typeof window !== "undefined") {
      return window.location.origin;
    }

    return "";
  }, []);

  const shareableLink = useMemo(() => {
    if (!baseAppUrl || !organizationName) {
      return "";
    }

    return `${baseAppUrl}/feedback/${organizationName}`;
  }, [baseAppUrl, organizationName]);

  const copyLink = async () => {
    if (!shareableLink) {
      return;
    }

    try {
      await navigator.clipboard.writeText(shareableLink);
      setStatus({ type: "success", message: "Feedback link copied" });
    } catch {
      setStatus({ type: "error", message: "Unable to copy link" });
    }
  };

  const downloadQrImage = () => {
    const canvas = qrCanvasRef.current;
    if (!canvas || !organizationName) {
      setStatus({ type: "error", message: "QR code is not ready yet" });
      return;
    }

    try {
      const url = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = url;
      link.download = `${organizationName}-feedback-qr.png`;
      link.click();
      setStatus({ type: "success", message: "QR downloaded" });
    } catch {
      setStatus({ type: "error", message: "Unable to download QR image" });
    }
  };

  useEffect(() => {
    if (!ready) {
      return;
    }

    if (!process.env.NEXT_PUBLIC_API_URL) {
      setStatus({ type: "error", message: "API URL is not configured." });
      setLoading(false);
      return;
    }

    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const { response: res, data } = await requestJson(
          `${process.env.NEXT_PUBLIC_API_URL}/admin/analytics`,
          { headers: authHeaders }
        );

        if (res.status === 401) {
          logout();
          return;
        }

        if (!res.ok) {
          setStatus({ type: "error", message: data.msg || "Failed to load analytics" });
          return;
        }

        setAnalytics(data);
      } catch (error) {
        if (error.name === "AbortError") {
          setStatus({ type: "error", message: "Request timed out. Please try again." });
        } else {
          setStatus({ type: "error", message: "Unable to reach server" });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [ready, authHeaders, logout]);

  useEffect(() => {
    const updateChartWidth = () => {
      const maxWidth = Math.min(window.innerWidth - 120, 980);
      setChartWidth(Math.max(380, maxWidth));
    };

    updateChartWidth();
    window.addEventListener("resize", updateChartWidth);
    return () => window.removeEventListener("resize", updateChartWidth);
  }, []);

  if (!ready) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <AdminShell
      title="Dashboard"
      subtitle="Analytics overview and quick sharing"
      organizationName={organizationName}
      onLogout={logout}
    >
      <StatusMessage type={status.type} message={status.message} className="mb-3" />

      {shareableLink && (
        <div className="card-premium mb-6 p-5 fade-up">
          <p className="text-sm text-muted mb-1 inline-flex items-center gap-2">
            <Link2 size={15} />
            Shareable feedback link
          </p>
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-4 items-start">
            <div>
              <p className="break-all font-medium leading-7">{shareableLink}</p>
              <p className="text-xs text-muted mt-2">
                Set NEXT_PUBLIC_APP_URL in production to use your hosted domain.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={copyLink}
                  className="btn-premium btn-primary inline-flex items-center gap-2"
                >
                  <Copy size={15} />
                  Copy link
                </button>
                <a
                  href={shareableLink}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-premium btn-secondary inline-flex items-center gap-2"
                >
                  <ExternalLink size={15} />
                  Open link
                </a>
                <button
                  onClick={downloadQrImage}
                  className="btn-premium btn-secondary inline-flex items-center gap-2"
                >
                  <Download size={15} />
                  Download QR
                </button>
              </div>
            </div>

            <div className="soft-surface rounded-xl p-3 text-center w-fit">
              <p className="text-xs text-muted mb-2 inline-flex items-center gap-1">
                <QrCode size={14} />
                Scan QR
              </p>
              <QRCodeCanvas
                ref={qrCanvasRef}
                value={shareableLink}
                size={132}
                marginSize={1}
                bgColor="#ffffff"
                fgColor="#111827"
                className="mx-auto"
              />
            </div>
          </div>
        </div>
      )}

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 fade-up">
          <LoadingCard lines={2} />
          <LoadingCard lines={2} />
          <LoadingCard lines={2} />
        </div>
      )}

      {!loading && analytics && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 fade-up">
            <StatCard label="Total Feedback" value={analytics.totalFeedback} icon={MessageCircle} />
            <StatCard label="Read" value={analytics.readCount} icon={MailCheck} />
            <StatCard label="Unread" value={analytics.unreadCount} icon={MailWarning} />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 fade-up">
            <section className="xl:col-span-2 card-premium p-5">
              <h3 className="font-semibold mb-4">Feedback trend</h3>
              <div className="overflow-x-auto">
                <BarChart width={chartWidth} height={290} data={analytics.byDate || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-border)" />
                  <XAxis dataKey="date" tick={{ fill: "var(--muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: "var(--muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="var(--accent-strong)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </div>
            </section>

            <section className="card-premium p-5">
              <h3 className="font-semibold mb-4">Categories</h3>
              <div className="space-y-2">
                {(analytics.categories || []).length === 0 && (
                  <p className="text-sm text-muted">No category data yet.</p>
                )}

                {(analytics.categories || []).map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-sm soft-surface rounded-lg px-3 py-2">
                    <span className="text-muted">{item.name}</span>
                    <span className="font-semibold">{item.count}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </>
      )}
    </AdminShell>
  );
}

function StatCard({ label, value, icon: Icon }) {
  return (
    <div className="card-premium p-5 hover:-translate-y-1">
      <div className="inline-flex p-2 rounded-lg bg-surface border border-surface">
        <Icon size={18} />
      </div>
      <p className="text-sm text-muted mt-3">{label}</p>
      <p className="text-3xl font-semibold mt-2 tracking-tight">{value}</p>
    </div>
  );
}
