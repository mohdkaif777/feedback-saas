"use client";

import { useEffect, useMemo, useState } from "react";

type AppBootLoaderProps = {
  children: React.ReactNode;
};

const BOOT_STORAGE_KEY = "feedback-saas-booted";

export default function AppBootLoader({ children }: AppBootLoaderProps) {
  const [isBooting, setIsBooting] = useState(true);
  const [messageIndex, setMessageIndex] = useState(0);

  const messages = useMemo(
    () => ["Warming up the engine", "Tuning the pixels", "Lining up your dashboard"],
    []
  );

  useEffect(() => {
    if (typeof window === "undefined") {
      return undefined;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const minDuration = prefersReducedMotion ? 300 : 1600;

    let shouldShow = true;
    try {
      shouldShow = !window.sessionStorage.getItem(BOOT_STORAGE_KEY);
    } catch (error) {
      shouldShow = true;
    }

    if (!shouldShow) {
      setIsBooting(false);
      return undefined;
    }

    const messageTimer = window.setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % messages.length);
    }, 900);

    const timer = window.setTimeout(() => {
      setIsBooting(false);
      try {
        window.sessionStorage.setItem(BOOT_STORAGE_KEY, "true");
      } catch (error) {
        // Ignore storage errors and continue.
      }
    }, minDuration);

    return () => {
      window.clearTimeout(timer);
      window.clearInterval(messageTimer);
    };
  }, [messages.length]);

  useEffect(() => {
    if (typeof document === "undefined") {
      return undefined;
    }

    if (isBooting) {
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = previousOverflow;
      };
    }

    return undefined;
  }, [isBooting]);

  return (
    <>
      {isBooting && (
        <div className="app-boot-overlay" role="status" aria-live="polite">
          <div className="app-boot-card">
            <div className="app-boot-title">Booting Feedback SaaS</div>
            <div className="app-boot-bars" aria-hidden="true">
              <span className="app-boot-bar" />
              <span className="app-boot-bar" />
              <span className="app-boot-bar" />
              <span className="app-boot-bar" />
            </div>
            <p className="app-boot-message">{messages[messageIndex]}</p>
          </div>
        </div>
      )}
      <div className={isBooting ? "app-boot-content" : undefined}>{children}</div>
    </>
  );
}
