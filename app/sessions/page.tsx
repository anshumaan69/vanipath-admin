"use client";
import { useEffect, useState, useCallback } from "react";
import AdminLayout from "@/components/AdminLayout";
import { apiFetch } from "@/lib/api";
import { RefreshCw, Star, MessageSquare, Video } from "lucide-react";

interface Session {
  _id: string; type: string; status: string; cost: number;
  duration: number; rating?: number; review?: string;
  createdAt: string;
  user?: { name: string; email: string };
  astrologer?: { name: string; email: string };
}

const STATUS_BADGE: Record<string, JSX.Element> = {
  completed: <span className="badge badge-green">Completed</span>,
  active:    <span className="badge badge-cyan">Active</span>,
  requested: <span className="badge badge-yellow">Requested</span>,
  accepted:  <span className="badge badge-purple">Accepted</span>,
  rejected:  <span className="badge badge-red">Rejected</span>,
  cancelled: <span className="badge badge-gray">Cancelled</span>,
};

function Stars({ n }: { n?: number }) {
  if (!n) return <span style={{ color: "var(--text-dim)", fontSize: 12 }}>—</span>;
  return <span style={{ color: "var(--gold)", letterSpacing: 1 }}>{"★".repeat(n)}{"☆".repeat(5 - n)}</span>;
}

export default function SessionsPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [type,   setType]   = useState("");
  const [page, setPage] = useState(1);
  const LIMIT = 15;

  const load = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
    if (status) params.set("status", status);
    if (type)   params.set("type", type);
    apiFetch<{ success: boolean; sessions: Session[]; total: number }>(`/api/admin/sessions?${params}`)
      .then(d => { setSessions(d.sessions); setTotal(d.total); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page, status, type]);

  useEffect(() => { load(); }, [load]);

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <AdminLayout title="Consultations">
      <div className="page-header">
        <h1>💬 Consultation Sessions</h1>
        <p>{total} total sessions on the platform</p>
      </div>

      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <select className="select" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }} style={{ width: 170 }}>
          <option value="">All Statuses</option>
          <option value="completed">Completed</option>
          <option value="active">Active</option>
          <option value="requested">Requested</option>
          <option value="rejected">Rejected</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select className="select" value={type} onChange={e => { setType(e.target.value); setPage(1); }} style={{ width: 150 }}>
          <option value="">All Types</option>
          <option value="chat">Chat</option>
          <option value="video">Video</option>
        </select>
        <button className="btn btn-ghost" onClick={load}><RefreshCw size={14} /> Refresh</button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>User → Astrologer</th>
              <th>Type</th>
              <th>Duration</th>
              <th>Cost</th>
              <th>Rating</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={{ textAlign: "center", padding: 40 }}><div className="spinner" style={{ margin: "0 auto" }} /></td></tr>
            ) : sessions.length === 0 ? (
              <tr><td colSpan={7} style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No sessions found</td></tr>
            ) : sessions.map(s => (
              <tr key={s._id}>
                <td>
                  <div style={{ fontSize: 13.5 }}>
                    <span style={{ fontWeight: 500 }}>{s.user?.name || "Unknown"}</span>
                    <span style={{ color: "var(--text-muted)", margin: "0 6px" }}>→</span>
                    <span style={{ color: "var(--purple-soft)" }}>{s.astrologer?.name || "Unknown"}</span>
                  </div>
                </td>
                <td>
                  {s.type === "video"
                    ? <span style={{ display: "flex", alignItems: "center", gap: 5, color: "var(--cyan)" }}><Video size={13} /> Video</span>
                    : <span style={{ display: "flex", alignItems: "center", gap: 5, color: "var(--purple-soft)" }}><MessageSquare size={13} /> Chat</span>}
                </td>
                <td style={{ color: "var(--text-secondary)" }}>{s.duration ? `${s.duration} min` : "—"}</td>
                <td style={{ color: "var(--gold-soft)", fontWeight: 600 }}>₹{s.cost?.toFixed(2) || "0.00"}</td>
                <td><Stars n={s.rating} /></td>
                <td>{STATUS_BADGE[s.status] || <span className="badge badge-gray">{s.status}</span>}</td>
                <td style={{ color: "var(--text-muted)", fontSize: 12.5 }}>
                  {new Date(s.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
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
