"use client";
import { useEffect, useState, useCallback } from "react";
import AdminLayout from "@/components/AdminLayout";
import { apiFetch } from "@/lib/api";
import { Search, RefreshCw, Check, X, Eye } from "lucide-react";

interface Astrologer {
  _id: string; name: string; email: string; phone?: string;
  applicationStatus: string; expertise?: string[]; languages?: string[];
  experience?: number; city?: string; consultationFee?: number;
  createdAt: string; kycDocuments?: { aadharFront?: string; aadharBack?: string; panCard?: string };
  bankDetails?: { accountNumber?: string; ifscCode?: string; bankName?: string; accountHolderName?: string };
}

const STATUS_BADGE: Record<string, JSX.Element> = {
  approved:            <span className="badge badge-green">Approved</span>,
  active:              <span className="badge badge-green">Active</span>,
  pending:             <span className="badge badge-yellow">Pending</span>,
  pending_verification:<span className="badge badge-yellow">KYC Review</span>,
  rejected:            <span className="badge badge-red">Rejected</span>,
  none:                <span className="badge badge-gray">None</span>,
};

function initials(name?: string) {
  if (!name) return "?";
  return name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
}

export default function AstrologersPage() {
  const [astros, setAstros] = useState<Astrologer[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState("");
  const [status, setStatus]   = useState("");
  const [page, setPage]       = useState(1);
  const [selected, setSelected] = useState<Astrologer | null>(null);
  const [updating, setUpdating] = useState("");
  const LIMIT = 15;

  const load = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    apiFetch<{ success: boolean; astrologers: Astrologer[]; total: number }>(`/api/admin/astrologers?${params}`)
      .then(d => { setAstros(d.astrologers); setTotal(d.total); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page, search, status]);

  useEffect(() => { load(); }, [load]);

  async function updateStatus(id: string, newStatus: string) {
    setUpdating(id);
    try {
      await apiFetch(`/api/admin/astrologer/status/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus }),
      });
      load();
      if (selected?._id === id) setSelected(null);
    } catch (e) { console.error(e); }
    finally { setUpdating(""); }
  }

  const totalPages = Math.ceil(total / LIMIT);
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:6313";

  return (
    <AdminLayout title="Astrologers">
      <div className="page-header">
        <h1>⭐ Astrologer Management</h1>
        <p>{total} astrologer accounts registered</p>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
          <Search size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
          <input className="input" placeholder="Search name, email…" value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }} style={{ paddingLeft: 36 }} />
        </div>
        <select className="select" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }} style={{ width: 190 }}>
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="pending_verification">KYC Review</option>
          <option value="approved">Approved</option>
          <option value="active">Active</option>
          <option value="rejected">Rejected</option>
        </select>
        <button className="btn btn-ghost" onClick={load}><RefreshCw size={14} /> Refresh</button>
      </div>

      {/* Table */}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Astrologer</th>
              <th>Expertise</th>
              <th>Experience</th>
              <th>Fee / min</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ textAlign: "center", padding: 40 }}><div className="spinner" style={{ margin: "0 auto" }} /></td></tr>
            ) : astros.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No astrologers found</td></tr>
            ) : astros.map(a => (
              <tr key={a._id}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div className="avatar" style={{ width: 34, height: 34, fontSize: 12 }}>{initials(a.name)}</div>
                    <div>
                      <div style={{ fontWeight: 500 }}>{a.name || "—"}</div>
                      <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{a.email}</div>
                    </div>
                  </div>
                </td>
                <td style={{ maxWidth: 160 }}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                    {a.expertise?.slice(0, 2).map(x => <span key={x} className="badge badge-purple" style={{ fontSize: 10.5 }}>{x}</span>)}
                    {(a.expertise?.length || 0) > 2 && <span className="badge badge-gray" style={{ fontSize: 10.5 }}>+{(a.expertise?.length || 0) - 2}</span>}
                  </div>
                </td>
                <td style={{ color: "var(--text-secondary)" }}>{a.experience ? `${a.experience} yrs` : "—"}</td>
                <td style={{ color: "var(--gold-soft)", fontWeight: 600 }}>₹{a.consultationFee || 0}</td>
                <td>{STATUS_BADGE[a.applicationStatus] || <span className="badge badge-gray">{a.applicationStatus}</span>}</td>
                <td>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button className="btn btn-ghost btn-xs" onClick={() => setSelected(a)}><Eye size={12} /> View</button>
                    {a.applicationStatus !== "approved" && (
                      <button className="btn btn-success btn-xs" disabled={updating === a._id} onClick={() => updateStatus(a._id, "approved")}>
                        <Check size={12} /> Approve
                      </button>
                    )}
                    {a.applicationStatus !== "rejected" && (
                      <button className="btn btn-danger btn-xs" disabled={updating === a._id} onClick={() => updateStatus(a._id, "rejected")}>
                        <X size={12} /> Reject
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          <button className="page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
          {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map(p => (
            <button key={p} className={`page-btn${page === p ? " active" : ""}`} onClick={() => setPage(p)}>{p}</button>
          ))}
          <button className="page-btn" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
        </div>
      )}

      {/* Detail modal */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Astrologer Details</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                <div className="avatar" style={{ width: 48, height: 48, fontSize: 18 }}>{initials(selected.name)}</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{selected.name}</div>
                  <div style={{ fontSize: 13, color: "var(--text-muted)" }}>{selected.email}</div>
                </div>
                <div style={{ marginLeft: "auto" }}>{STATUS_BADGE[selected.applicationStatus]}</div>
              </div>

              {/* KYC Documents */}
              <div style={{ background: "rgba(255,255,255,.04)", borderRadius: 10, padding: 14 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", marginBottom: 10, textTransform: "uppercase", letterSpacing: 1 }}>KYC Documents</div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  {["aadharFront", "aadharBack", "panCard"].map(key => {
                    const url = selected.kycDocuments?.[key as keyof typeof selected.kycDocuments];
                    return (
                      <div key={key} style={{ flex: 1, minWidth: 100, textAlign: "center" }}>
                        <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 6 }}>{key}</div>
                        {url
                          ? <a href={`${API_URL}${url}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-xs">View Doc</a>
                          : <span style={{ fontSize: 12, color: "var(--text-dim)" }}>Not uploaded</span>}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Bank Details */}
              <div style={{ background: "rgba(255,255,255,.04)", borderRadius: 10, padding: 14 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", marginBottom: 10, textTransform: "uppercase", letterSpacing: 1 }}>Bank Details</div>
                {selected.bankDetails?.accountNumber ? (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, fontSize: 13 }}>
                    {Object.entries(selected.bankDetails).map(([k, v]) => (
                      <div key={k}><span style={{ color: "var(--text-muted)" }}>{k}: </span><span style={{ fontWeight: 500 }}>{v || "—"}</span></div>
                    ))}
                  </div>
                ) : <span style={{ fontSize: 13, color: "var(--text-dim)" }}>No bank details submitted</span>}
              </div>

              {/* Action buttons */}
              <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                {selected.applicationStatus !== "approved" && (
                  <button className="btn btn-success w-full" style={{ justifyContent: "center" }} onClick={() => updateStatus(selected._id, "approved")}>
                    <Check size={14} /> Approve Application
                  </button>
                )}
                {selected.applicationStatus !== "rejected" && (
                  <button className="btn btn-danger w-full" style={{ justifyContent: "center" }} onClick={() => updateStatus(selected._id, "rejected")}>
                    <X size={14} /> Reject Application
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
