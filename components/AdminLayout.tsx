"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { getToken } from "@/lib/api";

export default function AdminLayout({ children, title }: { children: React.ReactNode; title: string }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
    } else {
      setReady(true);
    }
  }, [router]);

  if (!ready) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-deep)" }}>
      <div className="spinner" />
    </div>
  );

  return (
    <div className="admin-layout">
      <Sidebar />
      <main className="admin-main">
        <div className="topbar">
          <span className="topbar-title">{title}</span>
          <div className="topbar-actions">
            <div style={{ fontSize: 12, color: "var(--text-muted)", background: "rgba(16,185,129,.1)", border: "1px solid rgba(16,185,129,.25)", padding: "4px 12px", borderRadius: 99, color: "var(--emerald)" }}>
              ● Live
            </div>
          </div>
        </div>
        <div className="page-content">{children}</div>
      </main>
    </div>
  );
}
