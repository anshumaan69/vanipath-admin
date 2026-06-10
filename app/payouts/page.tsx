"use client";
import { useEffect, useState, useCallback } from "react";
import AdminLayout from "@/components/AdminLayout";
import { apiFetch } from "@/lib/api";
import { RefreshCw, Check, X, TrendingDown, TrendingUp } from "lucide-react";

interface Transaction {
  _id: string; type: string; status: string; amount: number; description: string; createdAt: string;
  user?: { name: string; email: string; role: string };
}

const TYPE_BADGE: Record<string, JSX.Element> = {
  credit: <span className="badge badge-green">Credit ↑</span>,
  debit:  <span className="badge badge-red">Debit ↓</span>,
};

const STATUS_BADGE: Record<string, JSX.Element> = {
  completed: <span className="badge badge-green">Completed</span>,
  pending:   <span className="badge badge-yellow">Pending</span>,
  failed:    <span className="badge badge-red">Failed</span>,
};

export default function PayoutsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter]     = useState("");
  const [page, setPage] = useState(1);
  const [updating, setUpdating] = useState("");
  const LIMIT = 15;

  const load = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
    if (statusFilter) params.set("status", statusFilter);
    if (typeFilter)   params.set("type", typeFilter);
    apiFetch<{ success: boolean; transactions: Transaction[]; total: number }>(`/api/admin/transactions?${params}`)
      .then(d => { setTransactions(d.transactions); setTotal(d.total); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page, statusFilter, typeFilter]);

  useEffect(() => { load(); }, [load]);

  async function processPayout(id: string, status: "completed" | "failed") {
    setUpdating(id);
    try {
      await apiFetch(`/api/admin/transactions/payout/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
      load();
    } catch (e) { console.error(e); }
    finally { setUpdating(""); }
  }

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <AdminLayout title="Payouts & Transactions">
      <div className="page-header">
        <h1>💳 Payouts & Wallet Transactions</h1>
        <p>{total} total transactions on the platform</p>
      </div>

      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <select className="select" value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setPage(1); }} style={{ width: 160 }}>
          <option value="">All Types</option>
          <option value="credit">Credits</option>
          <option value="debit">Debits</option>
        </select>
        <select className="select" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} style={{ width: 160 }}>
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
          <option value="failed">Failed</option>
        </select>
        <button className="btn btn-ghost" onClick={load}><RefreshCw size={14} /> Refresh</button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Description</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={{ textAlign: "center", padding: 40 }}><div className="spinner" style={{ margin: "0 auto" }} /></td></tr>
            ) : transactions.length === 0 ? (
              <tr><td colSpan={7} style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No transactions found</td></tr>
            ) : transactions.map(t => (
              <tr key={t._id}>
                <td>
                  <div style={{ fontWeight: 500 }}>{t.user?.name || "—"}</div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{t.user?.role}</div>
                </td>
                <td>{TYPE_BADGE[t.type]}</td>
                <td style={{ fontWeight: 700, color: t.type === "credit" ? "var(--emerald)" : "var(--rose)" }}>
                  {t.type === "credit" ? "+" : "-"}₹{t.amount?.toFixed(2)}
                </td>
                <td className="truncate" style={{ maxWidth: 200, color: "var(--text-secondary)", fontSize: 13 }}>{t.description}</td>
                <td>{STATUS_BADGE[t.status]}</td>
                <td style={{ color: "var(--text-muted)", fontSize: 12.5 }}>
                  {new Date(t.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                </td>
                <td>
                  {t.description === "Wallet Withdrawal" && t.status === "pending" ? (
                    <div style={{ display: "flex", gap: 6 }}>
                      <button className="btn btn-success btn-xs" disabled={updating === t._id} onClick={() => processPayout(t._id, "completed")}>
                        <Check size={11} /> Approve
                      </button>
                      <button className="btn btn-danger btn-xs" disabled={updating === t._id} onClick={() => processPayout(t._id, "failed")}>
                        <X size={11} /> Reject
                      </button>
                    </div>
                  ) : <span style={{ color: "var(--text-dim)", fontSize: 12 }}>—</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button className="page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
          {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map(p => (
            <button key={p} className={`page-btn${page === p ? " active" : ""}`} onClick={() => setPage(p)}>{p}</button>
          ))}
          <button className="page-btn" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
        </div>
      )}
    </AdminLayout>
  );
}
