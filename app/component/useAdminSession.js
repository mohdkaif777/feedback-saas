"use client";
import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";

const decodeToken = (token) => {
  try {
    const payload = token.split(".")[1];
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    const decodedPayload = atob(padded);
    return JSON.parse(decodedPayload);
  } catch {
    return null;
  }
};

export default function useAdminSession() {
  const router = useRouter();
  const subscribe = useCallback((onStoreChange) => {
    if (typeof window === "undefined") {
      return () => {};
    }

    const handleTokenChange = () => onStoreChange();
    window.addEventListener("storage", handleTokenChange);
    window.addEventListener("token-change", handleTokenChange);

    return () => {
      window.removeEventListener("storage", handleTokenChange);
      window.removeEventListener("token-change", handleTokenChange);
    };
  }, []);

  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

  const token = useSyncExternalStore(
    subscribe,
    () => {
      if (typeof window === "undefined") {
        return "";
      }

      return localStorage.getItem("token") || "";
    },
    () => ""
  );

  const admin = useMemo(() => {
    if (!token) {
      return null;
    }

    return decodeToken(token);
  }, [token]);

  const ready = Boolean(token && admin?.id && admin?.exp);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    if (!token) {
      router.replace("/admin/login");
      return;
    }

    if (!admin?.id || !admin?.exp || admin.exp * 1000 < Date.now()) {
      localStorage.removeItem("token");
      window.dispatchEvent(new Event("token-change"));
      router.replace("/admin/login");
    }
  }, [hydrated, token, admin, router]);

  const authHeaders = useMemo(() => {
    if (!token) {
      return {};
    }

    return {
      Authorization: `Bearer ${token}`
    };
  }, [token]);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("token-change"));
    router.replace("/admin/login");
  }, [router]);

  return useMemo(() => ({
    ready,
    token,
    admin,
    authHeaders,
    logout
  }), [ready, token, admin, authHeaders, logout]);
}

