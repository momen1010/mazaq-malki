"use client";

import { useEffect, useState } from "react";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const DISMISS_KEY = "am-install-dismissed";
const VISITS_KEY = "am-visits";

export default function PwaRegister() {
  const [prompt, setPrompt] = useState<{ prompt: () => Promise<void> } | null>(null);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      const url = `${BASE}/sw.js`;
      navigator.serviceWorker.register(url, { scope: `${BASE}/` }).catch(() => {});
    }
  }, []);

  useEffect(() => {
    const visits = Number(localStorage.getItem(VISITS_KEY) ?? "0") + 1;
    localStorage.setItem(VISITS_KEY, String(visits));

    const onPrompt = (e: Event) => {
      e.preventDefault();
      if (localStorage.getItem(DISMISS_KEY) === "1") return;
      if (visits < 2) return; // مش بنطلب التثبيت من أول زيارة
      setPrompt(e as unknown as { prompt: () => Promise<void> });
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (!prompt) return null;

  return (
    <div className="fixed inset-x-3 bottom-3 z-40 rounded-2xl border border-line bg-surface p-3 shadow-lg">
      <p className="text-sm font-semibold">تحب تحط المذاق الملكي على شاشتك الرئيسية؟</p>
      <div className="mt-2 flex gap-2">
        <button
          onClick={async () => {
            try { await prompt.prompt(); } finally { setPrompt(null); localStorage.setItem(DISMISS_KEY, "1"); }
          }}
          className="min-h-10 flex-1 rounded-full bg-deep px-4 text-sm font-bold text-[#FFF3D6]"
        >
          تثبيت
        </button>
        <button
          onClick={() => { localStorage.setItem(DISMISS_KEY, "1"); setPrompt(null); }}
          className="min-h-10 rounded-full border border-line px-4 text-sm font-semibold"
        >
          مش دلوقتي
        </button>
      </div>
    </div>
  );
}
