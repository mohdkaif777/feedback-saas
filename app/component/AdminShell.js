"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  MessageSquareText,
  SlidersHorizontal,
  LogOut,
  Moon,
  Sun,
  Sparkles,
  Building2
} from "lucide-react";

const menuItems = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Feedbacks", href: "/admin/feedbacks", icon: MessageSquareText },
  { label: "Form Builder", href: "/admin/form-builder", icon: SlidersHorizontal }
];

export default function AdminShell({ title, subtitle, organizationName, onLogout, children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === "undefined") {
      return false;
    }

    const storedTheme = localStorage.getItem("admin_theme");
    if (storedTheme) {
      return storedTheme === "dark";
    }

    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    localStorage.setItem("admin_theme", darkMode ? "dark" : "light");
    document.documentElement.dataset.theme = darkMode ? "dark" : "light";
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode((prev) => !prev);
  };

  return (
    <div className="min-h-screen app-bg text-foreground">
      <aside className="hidden md:flex fixed inset-y-0 left-0 w-72 border-r border-surface soft-surface flex-col px-4 py-6">
        <div className="mb-8 px-1">
          <div className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold tracking-[0.08em] uppercase bg-surface border border-surface text-muted">
            <Sparkles size={14} />
            SaaS Control
          </div>
          <h1 className="text-xl font-semibold mt-3">Feedback SaaS</h1>
          {organizationName && (
            <p className="text-sm text-muted mt-1 break-all inline-flex items-center gap-2">
              <Building2 size={15} />
              {organizationName}
            </p>
          )}
        </div>

        <nav className="flex-1 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            return (
              <button
                key={item.href}
                onClick={() => router.push(item.href)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left font-medium ${
                  active
                    ? "bg-[linear-gradient(135deg,var(--accent),var(--accent-strong))] text-white shadow-lg"
                    : "hover:bg-surface"
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-rose-500/10 hover:text-rose-500"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </aside>

      <div className="md:pl-72">
        <header className="sticky top-0 z-10 px-4 py-3 md:px-6 md:py-4">
          <div className="glass-surface rounded-2xl px-4 py-3 md:px-6 md:py-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">{title}</h2>
              {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
            </div>

            <button
              onClick={toggleDarkMode}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-surface bg-surface hover:-translate-y-0.5"
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
              <span className="text-sm">{darkMode ? "Light" : "Dark"}</span>
            </button>
          </div>

          <div className="md:hidden flex gap-2 mt-3 overflow-x-auto">
            {menuItems.map((item) => {
              const active = pathname === item.href;
              return (
                <button
                  key={item.href}
                  onClick={() => router.push(item.href)}
                  className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap ${
                    active
                      ? "bg-[linear-gradient(135deg,var(--accent),var(--accent-strong))] text-white"
                      : "bg-surface"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              onClick={onLogout}
              className="px-3 py-1.5 rounded-lg text-sm bg-rose-500/15 text-rose-500"
            >
              Logout
            </button>
          </div>
          </div>
        </header>

        <main className="px-4 pb-8 md:px-6 md:pb-10 fade-in">{children}</main>
      </div>
    </div>
  );
}

