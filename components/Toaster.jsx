"use client";
import { useEffect, useState } from "react";

// Shows every alert() in the app as a small message card
export default function Toaster() {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const original = window.alert;
    let timer;
    window.alert = (text) => {
      const message = String(text);
      const ok = /success|saved|copied|sent to|created/i.test(message);
      setToast({ message, ok });
      clearTimeout(timer);
      timer = setTimeout(() => setToast(null), 3500);
    };
    return () => {
      window.alert = original;
      clearTimeout(timer);
    };
  }, []);

  // Give every form field a screen-reader name from its label or placeholder
  useEffect(() => {
    const fix = () =>
      document.querySelectorAll("input:not([aria-label]):not([type=checkbox]), select:not([aria-label])").forEach((el) => {
        const text = el.closest("div")?.querySelector("label")?.textContent || el.placeholder || el.name;
        if (text) el.setAttribute("aria-label", text.trim());
      });
    fix();
    const watcher = new MutationObserver(fix);
    watcher.observe(document.body, { childList: true, subtree: true });
    return () => watcher.disconnect();
  }, []);

  if (!toast) return null;
  return (
    <div role="status" className={`fixed left-1/2 top-5 z-50 w-[90%] max-w-sm -translate-x-1/2 rounded-2xl px-5 py-4 text-center font-bold shadow-2xl ${toast.ok ? "bg-lime-400 text-slate-900" : "bg-rose-500 text-white"}`}>
      {toast.message}
    </div>
  );
}