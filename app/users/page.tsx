"use client";
import { useEffect, useState, useCallback } from "react";
import AdminLayout from "@/components/AdminLayout";
import { apiFetch } from "@/lib/api";
import { Search, RefreshCw, IndianRupee } from "lucide-react";

interface User {
  _id: string; name: string; email: string; phone?: string;
  role: string; walletBalance: number; createdAt: string; picture?: string;
  applicationStatus?: string;
}

function roleBadge(role: string) {
  if (role === "admin")      return <span className="badge badge-purple">Admin</span>;
  if (role === "astrologer") return <span className="badge badge-yellow">Astrologer</span>;
  return <span className="badge badge-cyan">User</span>;
}

function initials(name?: string) {
  if (!name) return "?";
  return name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const LIMIT = 15;

  const load = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
    if (search) params.set("search", search);
    if (role)   params.set("role", role);
    apiFetch<{ success: boolean; users: User[]; total: number }>(`/api/admin/users?${params}`)
      .then(d => { setUsers(d.users); setTotal(d.total); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page, search, role]);

  useEffect(() => { load(); }, [load]);

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <AdminLayout title="Users">
      <div className="page-header">
        <h1>👤 Users Directory</h1>
        <p>{total} registered accounts</p>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
          <Search size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
          <input className="input" placeholder="Search name, email, phone…" value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            style={{ paddingLeft: 36 }} />
        </div>
        <select className="select" value={role} onChange={e => { setRole(e.target.value); setPage(1); }} style={{ width: 160 }}>
          <option value="">All Roles</option>
          <option value="user">Users</option>
          <option value="astrologer">Astrologers</option>
          <option value="admin">Admins</option>
        </select>
        <button className="btn btn-ghost" onClick={load}><RefreshCw size={14} /> Refresh</button>
      </div>

      {/* Table */}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Wallet</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ textAlign: "center", padding: 40 }}><div className="spinner" style={{ margin: "0 auto" }} /></td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No users found</td></tr>
            ) : users.map(u => (
              <tr key={u._id}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div className="avatar" style={{ width: 34, height: 34, fontSize: 12 }}>{initials(u.name)}</div>
                    <span style={{ fontWeight: 500 }}>{u.name || "—"}</span>
                  </div>
                </td>
                <td className="truncate" style={{ color: "var(--text-secondary)", maxWidth: 200 }}>{u.email}</td>
                <td style={{ color: "var(--text-secondary)" }}>{u.phone || "—"}</td>
                <td>{roleBadge(u.role)}</td>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: 4, color: "var(--emerald)", fontWeight: 600 }}>
                    <IndianRupee size={13} />{u.walletBalance?.toFixed(2) || "0.00"}
                  </div>
                </td>
                <td style={{ color: "var(--text-muted)", fontSize: 12.5 }}>
                  {new Date(u.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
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
    </AdminLayout>
  );
}
