"use client";
import { useEffect, useState, useCallback } from "react";
import AdminLayout from "@/components/AdminLayout";
import { apiFetch } from "@/lib/api";
import { RefreshCw, Edit, Save, X } from "lucide-react";

interface Booking {
  _id: string; status: string; scheduledDate: string; paymentStatus: string; meetLink?: string;
  user?: { name: string; email: string; phone?: string };
  astrologer?: { name: string; email: string };
  ritual?: { name: string; price: number };
}

const STATUS_BADGE: Record<string, JSX.Element> = {
  pending:   <span className="badge badge-yellow">Pending</span>,
  confirmed: <span className="badge badge-cyan">Confirmed</span>,
  completed: <span className="badge badge-green">Completed</span>,
  cancelled: <span className="badge badge-red">Cancelled</span>,
};

export default function HawanPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<string | null>(null);
  const [editData, setEditData] = useState({ status: "", meetLink: "", scheduledDate: "" });
  const LIMIT = 15;

  const load = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
    if (status) params.set("status", status);
    apiFetch<{ success: boolean; bookings: Booking[]; total: number }>(`/api/admin/hawan-bookings?${params}`)
      .then(d => { setBookings(d.bookings); setTotal(d.total); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page, status]);

  useEffect(() => { load(); }, [load]);

  function startEdit(b: Booking) {
    setEditing(b._id);
    setEditData({ status: b.status, meetLink: b.meetLink || "", scheduledDate: b.scheduledDate?.split("T")[0] || "" });
  }

  async function saveEdit(id: string) {
    try {
      await apiFetch(`/api/admin/hawan-bookings/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: editData.status, meetLink: editData.meetLink, scheduledDate: editData.scheduledDate }),
      });
      setEditing(null);
      load();
    } catch (e) { console.error(e); }
  }

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <AdminLayout title="Hawan Bookings">
      <div className="page-header">
        <h1>🔥 Hawan Bookings</h1>
        <p>{total} ritual bookings total</p>
      </div>

      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        <select className="select" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }} style={{ width: 170 }}>
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <button className="btn btn-ghost" onClick={load}><RefreshCw size={14} /> Refresh</button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Ritual</th>
              <th>Astrologer</th>
              <th>Date</th>
              <th>Status</th>
              <th>Meet Link</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={{ textAlign: "center", padding: 40 }}><div className="spinner" style={{ margin: "0 auto" }} /></td></tr>
            ) : bookings.length === 0 ? (
              <tr><td colSpan={7} style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No bookings found</td></tr>
            ) : bookings.map(b => (
              <tr key={b._id}>
                <td>
                  <div style={{ fontWeight: 500 }}>{b.user?.name || "—"}</div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{b.user?.phone || b.user?.email}</div>
                </td>
                <td style={{ color: "var(--gold-soft)", fontWeight: 600 }}>{b.ritual?.name || "—"}</td>
                <td style={{ color: "var(--purple-soft)" }}>{b.astrologer?.name || "—"}</td>
                <td style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>
                  {b.scheduledDate ? new Date(b.scheduledDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                </td>
                <td>{STATUS_BADGE[b.status] || <span className="badge badge-gray">{b.status}</span>}</td>
                <td style={{ maxWidth: 140 }}>
                  {b.meetLink
                    ? <a href={b.meetLink} target="_blank" rel="noopener noreferrer" className="badge badge-cyan" style={{ textDecoration: "none" }}>Join Link ↗</a>
                    : <span style={{ color: "var(--text-dim)", fontSize: 12 }}>Not set</span>}
                </td>
                <td><button className="btn btn-ghost btn-xs" onClick={() => startEdit(b)}><Edit size={12} /> Edit</button></td>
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

      {/* Edit modal */}
      {editing && (
        <div className="modal-overlay" onClick={() => setEditing(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Edit Hawan Booking</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="select" value={editData.status} onChange={e => setEditData(d => ({ ...d, status: e.target.value }))}>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Scheduled Date</label>
                <input className="input" type="date" value={editData.scheduledDate} onChange={e => setEditData(d => ({ ...d, scheduledDate: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Google Meet / Live Link</label>
                <input className="input" type="url" placeholder="https://meet.google.com/..." value={editData.meetLink} onChange={e => setEditData(d => ({ ...d, meetLink: e.target.value }))} />
              </div>
              <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                <button className="btn btn-primary w-full" style={{ justifyContent: "center" }} onClick={() => saveEdit(editing)}><Save size={14} /> Save Changes</button>
                <button className="btn btn-ghost" onClick={() => setEditing(null)}><X size={14} /></button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
