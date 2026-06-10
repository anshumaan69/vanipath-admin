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
  isAI?: boolean; openaiApiKey?: string; aiPrompt?: string;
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

  // Astrologer Creation Form State
  const [creating, setCreating] = useState(false);
  const [newAstro, setNewAstro] = useState({
    name: "", email: "", password: "", isAI: true, openaiApiKey: "", aiPrompt: "",
    expertise: [] as string[], languages: [] as string[], consultationFee: 5, bio: ""
  });
  const [submitting, setSubmitting] = useState(false);
  const [createError, setCreateError] = useState("");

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

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setCreateError("");
    try {
      await apiFetch("/api/admin/astrologers", {
        method: "POST",
        body: JSON.stringify(newAstro)
      });
      setCreating(false);
      setNewAstro({
        name: "", email: "", password: "", isAI: true, openaiApiKey: "", aiPrompt: "",
        expertise: [], languages: [], consultationFee: 5, bio: ""
      });
      load();
    } catch (err: any) {
      setCreateError(err.message || "Failed to create astrologer");
    } finally {
      setSubmitting(false);
    }
  }

  const totalPages = Math.ceil(total / LIMIT);
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:6313";

  return (
    <AdminLayout title="Astrologers">
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1>✦ Astrologer Management</h1>
          <p>${total} astrologer accounts registered</p>
        </div>
        <button className="btn btn-primary" onClick={() => setCreating(true)}>+ Add Astrologer</button>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
          <Search size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
          <input className="input" placeholder="Search name, email..." value={search}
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
                      <div style={{ fontWeight: 500, display: "flex", alignItems: "center", gap: 6 }}>
                        {a.name || "—"}
                        {a.isAI && <span className="badge badge-purple" style={{ fontSize: 9, padding: "2px 4px" }}>AI Bot</span>}
                      </div>
                      <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{a.email}</div>
                    </div>
                  </div>
                </td>
                <td style={{ maxWidth: 160 }}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                    {a.expertise?.slice(0, 2).map(x => <span key={x} className="badge badge-purple" style={{ fontSize: 10.5 }}>{x}</span>)}
                    {(a.expertise?.length || 0) > 2 && <span className="badge badge-gray" style={{ fontSize: 10.5 }}>+${(a.expertise?.length || 0) - 2}</span>}
                  </div>
                </td>
                <td style={{ color: "var(--text-secondary)" }}>{a.experience ? `${a.experience} yrs` : "—"}</td>
                <td style={{ color: "var(--gold-soft)", fontWeight: 600 }}>₹${a.consultationFee || 0}</td>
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

      {/* Creation Modal */}
      {creating && (
        <div className="modal-overlay" onClick={() => setCreating(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 550, maxHeight: "85vh", overflowY: "auto" }}>
            <h2 className="modal-title">Create Astrologer Profile</h2>
            <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {createError && <div style={{ color: "var(--text-red)", fontSize: 13, background: "rgba(239, 68, 68, 0.1)", padding: 8, borderRadius: 6 }}>${createError}</div>}
              
              <div style={{ display: "flex", gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 12, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>Full Name</label>
                  <input className="input" required value={newAstro.name} onChange={e => setNewAstro({ ...newAstro, name: e.target.value })} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 12, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>Email</label>
                  <input className="input" type="email" required value={newAstro.email} onChange={e => setNewAstro({ ...newAstro, email: e.target.value })} />
                </div>
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 12, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>Password (Optional)</label>
                  <input className="input" type="password" placeholder="Auto-generated if blank" value={newAstro.password} onChange={e => setNewAstro({ ...newAstro, password: e.target.value })} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 12, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>Fee (per min)</label>
                  <input className="input" type="number" required min={0} value={newAstro.consultationFee} onChange={e => setNewAstro({ ...newAstro, consultationFee: parseFloat(e.target.value) || 0 })} />
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "6px 0" }}>
                <input type="checkbox" id="isAI" checked={newAstro.isAI} onChange={e => setNewAstro({ ...newAstro, isAI: e.target.checked })} style={{ width: 16, height: 16 }} />
                <label htmlFor="isAI" style={{ fontSize: 13, fontWeight: 500, cursor: "pointer" }}>Is AI Astrologer Bot (OpenAI)</label>
              </div>

              {newAstro.isAI && (
                <div style={{ background: "rgba(147, 51, 234, 0.05)", border: "1px solid rgba(147, 51, 234, 0.15)", borderRadius: 8, padding: 12, display: "flex", flexDirection: "column", gap: 10 }}>
                  <div>
                    <label style={{ fontSize: 12, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>OpenAI API Key (Optional)</label>
                    <input className="input" type="password" placeholder="Leave blank to use system key" value={newAstro.openaiApiKey} onChange={e => setNewAstro({ ...newAstro, openaiApiKey: e.target.value })} />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>System Prompt / Bot Personality</label>
                    <textarea className="input" rows={3} placeholder="Speak in cosmic metaphors, Vedic principles, etc..." value={newAstro.aiPrompt} onChange={e => setNewAstro({ ...newAstro, aiPrompt: e.target.value })} style={{ height: "auto", resize: "vertical" }} />
                  </div>
                </div>
              )}

              <div>
                <label style={{ fontSize: 12, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>Expertise (comma separated)</label>
                <input className="input" placeholder="e.g. Love, Career, Marriage, Finance" value={newAstro.expertise.join(", ")} onChange={e => setNewAstro({ ...newAstro, expertise: e.target.value.split(",").map(x => x.trim()).filter(Boolean) })} />
              </div>

              <div>
                <label style={{ fontSize: 12, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>Languages (comma separated)</label>
                <input className="input" placeholder="e.g. English, Hindi" value={newAstro.languages.join(", ")} onChange={e => setNewAstro({ ...newAstro, languages: e.target.value.split(",").map(x => x.trim()).filter(Boolean) })} />
              </div>

              <div>
                <label style={{ fontSize: 12, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>Bio</label>
                <textarea className="input" rows={2} value={newAstro.bio} onChange={e => setNewAstro({ ...newAstro, bio: e.target.value })} style={{ height: "auto", resize: "vertical" }} />
              </div>

              <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                <button className="btn btn-ghost w-full" type="button" onClick={() => setCreating(false)}>Cancel</button>
                <button className="btn btn-primary w-full" type="submit" disabled={submitting}>{submitting ? "Creating..." : "Create Profile"}</button>
              </div>
            </form>
          </div>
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
                  <div style={{ fontWeight: 700, fontSize: 16, display: "flex", alignItems: "center", gap: 8 }}>
                    ${selected.name}
                    {selected.isAI && <span className="badge badge-purple" style={{ fontSize: 10, padding: "2px 6px" }}>AI Bot</span>}
                  </div>
                  <div style={{ fontSize: 13, color: "var(--text-muted)" }}>${selected.email}</div>
                </div>
                <div style={{ marginLeft: "auto" }}>{STATUS_BADGE[selected.applicationStatus]}</div>
              </div>

              {/* AI Details */}
              {selected.isAI && (
                <div style={{ background: "rgba(147, 51, 234, 0.06)", border: "1px solid rgba(147, 51, 234, 0.15)", borderRadius: 10, padding: 14 }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: "var(--purple-light)", marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>AI Config (OpenAI)</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13 }}>
                    <div><span style={{ color: "var(--text-muted)" }}>API Key: </span><span style={{ fontFamily: "monospace" }}>{selected.openaiApiKey ? "••••••••••••••••" : "System Fallback Key"}</span></div>
                    <div><span style={{ color: "var(--text-muted)" }}>Prompt: </span><div style={{ marginTop: 4, fontStyle: "italic", whiteSpace: "pre-wrap", background: "rgba(0,0,0,0.15)", padding: 8, borderRadius: 6, maxHeight: 120, overflowY: "auto" }}>{selected.aiPrompt || "Default Astrologer Prompt"}</div></div>
                  </div>
                </div>
              )}

              {/* KYC Documents */}
              {!selected.isAI && (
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
              )}

              {/* Bank Details */}
              {!selected.isAI && (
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
              )}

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
