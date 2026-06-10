"use client";
import { useEffect, useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { apiFetch } from "@/lib/api";
import { Users, Star, MessageSquare, IndianRupee, Flame, ShoppingBag, TrendingUp, AlertCircle } from "lucide-react";

interface Stats {
  users: { total: number; astrologers: number; approvedAstrologers: number; pendingAstrologers: number };
  sessions: { total: number; completed: number; active: number };
  financials: { sessionRevenue: number; orderRevenue: number; totalRevenue: number; pendingPayoutsCount: number; pendingPayoutsVolume: number };
  hawans: { total: number; pending: number };
  orders: { total: number; pending: number };
}

function StatCard({ label, value, sub, icon: Icon, color, bg }: {
  label: string; value: string | number; sub?: string;
  icon: React.ElementType; color: string; bg: string;
}) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ background: bg }}>
        <Icon size={20} color={color} />
      </div>
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {sub && <div className="stat-sub">{sub}</div>}
      </div>
    </div>
  );
}

function fmt(n: number) {
  if (n >= 1e6) return "₹" + (n / 1e6).toFixed(1) + "M";
  if (n >= 1e3) return "₹" + (n / 1e3).toFixed(1) + "K";
  return "₹" + n.toFixed(0);
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<{ success: boolean; stats: Stats }>("/api/admin/dashboard-stats")
      .then(d => setStats(d.stats))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminLayout title="Dashboard">
      <div className="page-header">
        <h1>✦ Command Centre</h1>
        <p>Real-time overview of your VaaniPath ecosystem</p>
      </div>

      {loading && <div className="spinner" />}
      {error && (
        <div style={{ background: "rgba(244,63,94,.1)", border: "1px solid rgba(244,63,94,.3)", borderRadius: 12, padding: "14px 18px", display: "flex", gap: 10, alignItems: "center", color: "var(--rose)" }}>
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {stats && (
        <>
          {/* Row 1 — Key Metrics */}
          <div className="grid-4 mb-6">
            <StatCard label="Total Users"       value={stats.users.total}                icon={Users}         color="#a78bfa" bg="rgba(167,139,250,.15)" />
            <StatCard label="Astrologers"       value={stats.users.astrologers}           icon={Star}          color="#fcd34d" bg="rgba(252,211,77,.12)"  sub={`${stats.users.approvedAstrologers} approved`} />
            <StatCard label="Sessions"          value={stats.sessions.total}             icon={MessageSquare} color="#22d3ee" bg="rgba(34,211,238,.12)"   sub={`${stats.sessions.active} active now`} />
            <StatCard label="Total Revenue"     value={fmt(stats.financials.totalRevenue)} icon={IndianRupee} color="#34d399" bg="rgba(52,211,153,.12)"  sub={`Shop ₹${stats.financials.orderRevenue.toFixed(0)}`} />
          </div>

          {/* Row 2 — Secondary */}
          <div className="grid-4 mb-6">
            <StatCard label="Pending Astrologers" value={stats.users.pendingAstrologers}       icon={AlertCircle}   color="#fb7185" bg="rgba(251,113,133,.12)" sub="Awaiting verification" />
            <StatCard label="Completed Sessions"  value={stats.sessions.completed}             icon={TrendingUp}    color="#a78bfa" bg="rgba(167,139,250,.15)" />
            <StatCard label="Hawan Bookings"      value={stats.hawans.total}                   icon={Flame}         color="#f97316" bg="rgba(249,115,22,.12)"  sub={`${stats.hawans.pending} pending`} />
            <StatCard label="Shop Orders"         value={stats.orders.total}                   icon={ShoppingBag}   color="#22d3ee" bg="rgba(34,211,238,.12)"  sub={`${stats.orders.pending} pending`} />
          </div>

          {/* Row 3 — Financial breakdown */}
          <div className="grid-2">
            <div className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 16, fontWeight: 700 }}>Revenue Breakdown</h2>
                <IndianRupee size={18} color="var(--emerald)" />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {[
                  { label: "Consultation Revenue", value: stats.financials.sessionRevenue, color: "#a78bfa", pct: stats.financials.totalRevenue ? (stats.financials.sessionRevenue / stats.financials.totalRevenue) * 100 : 0 },
                  { label: "Shop Revenue",          value: stats.financials.orderRevenue,   color: "#22d3ee", pct: stats.financials.totalRevenue ? (stats.financials.orderRevenue   / stats.financials.totalRevenue) * 100 : 0 },
                ].map(r => (
                  <div key={r.label}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>{r.label}</span>
                      <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>{fmt(r.value)}</span>
                    </div>
                    <div style={{ height: 6, background: "rgba(255,255,255,.06)", borderRadius: 99, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${r.pct}%`, background: r.color, borderRadius: 99, transition: "width 1s ease" }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 16, fontWeight: 700 }}>Pending Actions</h2>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {[
                  { label: "Astrologer applications", count: stats.users.pendingAstrologers, color: "var(--rose)",    href: "/astrologers?status=pending_verification" },
                  { label: "Payout requests",          count: stats.financials.pendingPayoutsCount, color: "var(--gold)", href: "/payouts" },
                  { label: "Hawan bookings pending",   count: stats.hawans.pending,          color: "var(--cyan)",   href: "/hawan?status=pending" },
                  { label: "Shop orders pending",      count: stats.orders.pending,           color: "var(--purple-soft)", href: "/shop?tab=orders" },
                ].map(item => (
                  <a key={item.label} href={item.href} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", background: "rgba(255,255,255,.03)", borderRadius: 10, textDecoration: "none", transition: "background .2s" }}
                     onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,.06)")}
                     onMouseLeave={e => (e.currentTarget.style.background = "rgba(255,255,255,.03)")}>
                    <span style={{ fontSize: 13.5, color: "var(--text-primary)" }}>{item.label}</span>
                    <span className="badge" style={{ background: `${item.color}22`, color: item.color }}>{item.count}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
}
